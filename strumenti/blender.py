"""Apre in Blender i pezzi di una cartella di parts/ e li risalva con le impostazioni giuste.

Lo avvia blender.cmd (strumenti/blender.js). Ogni file diventa una raccolta con lo stesso nome;
il pulsante "Salva i pezzi cambiati" sta nella barra sopra la vista 3D, dopo il menu Oggetto.
"""

import hashlib
import json
import os
import re
import struct
import sys

import bpy
import numpy

CARTELLA = os.path.abspath(sys.argv[sys.argv.index("--") + 1])

# varianti che occupano lo stesso posto di un altro pezzo: partono nascoste
VARIANTI = re.compile(r"^zavorra$|__.*(davanti2|dietro2|senza-turbo|senza-targa|bicilindrico|(?<!senza-)mychron)")
PISTE = {"PonteAPonte", "Linea"}
firme = {}


def figlie(raccolta):
    yield raccolta
    for figlia in raccolta.children:
        yield from figlie(figlia)


def raccolte():
    """Le raccolte che diventano file: quelle in cima, tranne le vuote."""
    return [r for r in bpy.context.scene.collection.children if r.all_objects]


def scheda(materiale):
    """Quello che distingue un materiale da un altro con lo stesso nome."""
    nodi = materiale.node_tree.nodes if materiale.use_nodes else []
    valori = []
    for nodo in nodi:
        if nodo.type == "TEX_IMAGE" and nodo.image:
            valori.append(nodo.image.filepath)
        for presa in nodo.inputs:
            valore = getattr(presa, "default_value", None)
            if isinstance(valore, (int, float)):
                valori.append(round(valore, 4))
            elif valore is not None and hasattr(valore, "__len__") and not isinstance(valore, str):
                valori.append([round(v, 4) for v in valore])
    return json.dumps([materiale.blend_method, *valori])


def firma(raccolta):
    """Riassunto di forma, posizione e materiali: cambia solo se il pezzo è cambiato."""
    insieme = hashlib.md5()
    scena = bpy.context.evaluated_depsgraph_get()
    for oggetto in sorted(raccolta.all_objects, key=lambda o: o.name):
        insieme.update(repr([[round(v, 6) for v in riga] for riga in oggetto.matrix_world]).encode())
        if oggetto.type not in {"MESH", "CURVE", "SURFACE", "FONT", "META"}:
            continue
        visto = oggetto.evaluated_get(scena)
        maglia = visto.to_mesh()
        if not maglia:
            continue

        def aggiungi(elenco, nome, quanti, tipo=numpy.float32):
            dati = numpy.empty(len(elenco) * quanti, tipo)
            elenco.foreach_get(nome, dati)
            insieme.update(dati.tobytes())

        aggiungi(maglia.vertices, "co", 3)
        aggiungi(maglia.loops, "vertex_index", 1, numpy.int32)
        aggiungi(maglia.polygons, "material_index", 1, numpy.int32)
        aggiungi(maglia.polygons, "use_smooth", 1, bool)
        aggiungi(maglia.corner_normals, "vector", 3)
        if maglia.uv_layers.active:
            aggiungi(maglia.uv_layers.active.data, "uv", 2)
        if maglia.color_attributes.active_color:
            aggiungi(maglia.color_attributes.active_color.data, "color", 4)
        for posto in oggetto.material_slots:
            materiale = posto.material
            insieme.update((materiale.name + scheda(materiale) if materiale else "-").encode())
        visto.to_mesh_clear()
    return insieme.hexdigest()


def alleggerisci(percorso):
    """Le immagini di parts/*/immagini servono solo da anteprima: restano fuori dal file."""
    with open(percorso, "rb") as file:
        dati = file.read()
    lungo = struct.unpack_from("<I", dati, 12)[0]
    testo = json.loads(dati[20 : 20 + lungo])
    corpo = dati[28 + lungo :]
    viste = testo.get("bufferViews", [])
    via = {}
    for immagine in testo.get("images", []):
        fonte = next(
            (
                bpy.path.abspath(i.filepath)
                for i in bpy.data.images
                if i.filepath and os.path.splitext(i.name)[0] == os.path.splitext(immagine.get("name", ""))[0]
            ),
            "",
        )
        if "bufferView" in immagine and os.path.basename(os.path.dirname(fonte)) == "immagini":
            via[immagine.pop("bufferView")] = 1
            immagine.pop("mimeType", None)
            relativo = os.path.relpath(fonte, os.path.dirname(percorso))
            immagine["uri"] = relativo.replace(os.sep, "/")
    if not via:
        return

    nuovo = bytearray()
    numeri = {}
    tenute = []
    for i, vista in enumerate(viste):
        if i in via:
            continue
        da = vista.get("byteOffset", 0)
        numeri[i] = len(tenute)
        tenute.append({**vista, "byteOffset": len(nuovo)})
        nuovo += corpo[da : da + vista["byteLength"]]
        nuovo += bytes(-len(nuovo) % 4)
    testo["bufferViews"] = tenute
    testo["buffers"][0]["byteLength"] = len(nuovo)
    for elenco in (testo.get("accessors", []), testo.get("images", [])):
        for voce in elenco:
            if "bufferView" in voce:
                voce["bufferView"] = numeri[voce["bufferView"]]
    capo = json.dumps(testo, ensure_ascii=False, separators=(",", ":")).encode()
    capo += b" " * (-len(capo) % 4)
    with open(percorso, "wb") as file:
        file.write(struct.pack("<4sII", b"glTF", 2, 28 + len(capo) + len(nuovo)))
        file.write(struct.pack("<I4s", len(capo), b"JSON") + capo)
        file.write(struct.pack("<I4s", len(nuovo), b"BIN\0") + nuovo)


def esporta(raccolta):
    vista = bpy.context.view_layer
    strato = vista.layer_collection.children[raccolta.name]
    if strato.exclude:
        raise RuntimeError("è spenta: riaccendi la casella accanto al nome")
    prima = (strato.hide_viewport, raccolta.hide_viewport)
    strato.hide_viewport = raccolta.hide_viewport = False
    nascosti = [o for o in raccolta.all_objects if o.hide_get()]
    for oggetto in nascosti:
        oggetto.hide_set(False)
    for oggetto in vista.objects:
        oggetto.select_set(False)
    for oggetto in raccolta.all_objects:
        oggetto.select_set(True)
    percorso = os.path.join(CARTELLA, raccolta.name + ".glb")
    provvisorio = os.path.join(CARTELLA, "~" + raccolta.name + ".tmp.glb")
    try:
        bpy.ops.export_scene.gltf(
            filepath=provvisorio,
            export_format="GLB",
            use_selection=True,
            export_apply=True,
            export_yup=True,
            export_vertex_color="ACTIVE",
            export_all_vertex_colors=False,
            export_draco_mesh_compression_enable=False,
            export_animations=False,
            export_skins=False,
            export_morph=False,
            export_cameras=False,
            export_lights=False,
        )
        alleggerisci(provvisorio)
        os.replace(provvisorio, percorso)
    finally:
        if os.path.exists(provvisorio):
            os.remove(provvisorio)
        for oggetto in nascosti:
            oggetto.hide_set(True)
        strato.hide_viewport, raccolta.hide_viewport = prima


def salva():
    if bpy.context.mode != "OBJECT":
        bpy.ops.object.mode_set(mode="OBJECT")
    scelti = [o for o in bpy.context.view_layer.objects if o.select_get()]
    fatti, errori = [], []
    for raccolta in raccolte():
        nuova = firma(raccolta)
        if firme.get(raccolta.name) == nuova:
            continue
        try:
            esporta(raccolta)
            firme[raccolta.name] = nuova
            fatti.append(raccolta.name)
        except Exception as errore:
            errori.append(f"{raccolta.name}: {errore}")
    for oggetto in bpy.context.view_layer.objects:
        oggetto.select_set(oggetto in scelti)
    return fatti, errori


def apri():
    for oggetto in list(bpy.data.objects):
        bpy.data.objects.remove(oggetto)
    for raccolta in list(bpy.data.collections):
        bpy.data.collections.remove(raccolta)

    radice = bpy.context.view_layer.layer_collection
    oggetti = os.path.basename(CARTELLA) == "Paesaggio"
    noti = {}
    for numero, file in enumerate(sorted(f for f in os.listdir(CARTELLA) if f.lower().endswith(".glb"))):
        raccolta = bpy.data.collections.new(file[:-4])
        bpy.context.scene.collection.children.link(raccolta)
        strato = radice.children[raccolta.name]
        prima = set(bpy.data.objects)
        bpy.ops.import_scene.gltf(filepath=os.path.join(CARTELLA, file))
        for oggetto in set(bpy.data.objects) - prima:
            for dove in list(oggetto.users_collection):
                dove.objects.unlink(oggetto)
            raccolta.objects.link(oggetto)

        # un solo materiale per tutti i pezzi che hanno lo stesso
        for oggetto in raccolta.all_objects:
            for posto in oggetto.material_slots:
                if posto.material:
                    nome = re.sub(r"\.\d{3}$", "", posto.material.name)
                    posto.material = noti.setdefault((nome, scheda(posto.material)), posto.material)

        # gli oggetti del paesaggio stanno tutti nello stesso punto: se ne vede uno alla volta
        strato.hide_viewport = bool(VARIANTI.search(raccolta.name) or (oggetti and numero))

    for materiale in list(bpy.data.materials):
        if not materiale.users:
            bpy.data.materials.remove(materiale)
    for oggetto in bpy.context.view_layer.objects:
        oggetto.select_set(False)
    for raccolta in raccolte():
        firme[raccolta.name] = firma(raccolta)


class MALEOSSA_OT_salva(bpy.types.Operator):
    bl_idname = "maleossa.salva"
    bl_label = "Salva i pezzi cambiati"
    bl_description = "Riscrive in parts/ i file .glb dei pezzi modificati"

    def execute(self, _contesto):
        fatti, errori = salva()
        for errore in errori:
            self.report({"ERROR"}, errore)
        if fatti:
            self.report({"INFO"}, "Salvati: " + ", ".join(fatti))
        elif not errori:
            self.report({"INFO"}, "Nessun pezzo è cambiato")
        return {"FINISHED"}


def pulsante(barra, _contesto):
    barra.layout.operator("maleossa.salva", icon="EXPORT")


def mostra():
    """Colori dei materiali, tutto inquadrato."""
    for finestra in bpy.context.window_manager.windows:
        for area in finestra.screen.areas:
            if area.type != "VIEW_3D":
                continue
            area.spaces.active.shading.type = "MATERIAL"
            pista = os.path.basename(CARTELLA) in PISTE
            if pista:
                # le montagne sono lontane chilometri: senza questo restano tagliate
                area.spaces.active.clip_start = 0.5
                area.spaces.active.clip_end = 40000
            for parte in area.regions:
                if parte.type == "WINDOW":
                    with bpy.context.temp_override(window=finestra, area=area, region=parte):
                        # di una pista si inquadra la strada, non le montagne
                        strada = bpy.data.collections.get("asfalto") if pista else None
                        for oggetto in strada.all_objects if strada else []:
                            oggetto.select_set(True)
                        if strada:
                            bpy.ops.view3d.view_selected()
                            bpy.ops.object.select_all(action="DESELECT")
                        else:
                            bpy.ops.view3d.view_all()


if __name__ == "__main__":
    bpy.utils.register_class(MALEOSSA_OT_salva)
    bpy.types.VIEW3D_MT_editor_menus.append(pulsante)
    apri()
    # la finestra è pronta solo dopo il primo disegno
    bpy.app.timers.register(mostra, first_interval=0.5)
