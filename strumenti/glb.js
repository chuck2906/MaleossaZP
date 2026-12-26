// Legge un file .glb (glTF 2.0 binario), come quelli che esporta Blender. Rende i triangoli di
// ogni materiale già messi al loro posto, con i nomi che servono a strumenti/modelli.js.
// Niente librerie: si legge solo quello che serve, e il resto dà un errore chiaro.
const NUMERI = {
  5120: [1, 'readInt8', 127],
  5121: [1, 'readUInt8', 255],
  5122: [2, 'readInt16LE', 32767],
  5123: [2, 'readUInt16LE', 65535],
  5125: [4, 'readUInt32LE', 1],
  5126: [4, 'readFloatLE', 1],
};

const CAMPI = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 };

// estensioni che si possono ignorare: cambiano solo l'aspetto in altri programmi
const INNOCUE = /^KHR_(materials_|texture_transform$|lights_punctual$)/;

function apri(dati) {
  if (dati.length < 20 || dati.toString('latin1', 0, 4) !== 'glTF') {
    throw Error('non è un file GLB: in Blender scegli il formato "glTF binario (.glb)"');
  }

  const lungo = dati.readUInt32LE(12);
  const testo = JSON.parse(dati.toString('utf8', 20, 20 + lungo));
  const strane = (testo.extensionsRequired || []).filter(e => !INNOCUE.test(e));

  if (strane.some(e => /draco|meshopt/i.test(e))) {
    throw Error('è compresso: in Blender esporta con la casella "Compressione" spenta');
  }

  if (strane.length) {
    throw Error('usa funzioni non previste: ' + strane.join(', '));
  }

  return { testo, corpo: dati.subarray(28 + lungo) };
}

// un accessor come lista di numeri
function numeri({ testo, corpo }, i, campi) {
  const a = testo.accessors[i];
  const n = CAMPI[a.type];
  const [passo, leggi, massimo] = NUMERI[a.componentType];

  if (a.sparse || a.bufferView === undefined) {
    throw Error('ha dati "sparse": in Blender applica i modificatori e le forme, poi riesporta');
  }

  const v = testo.bufferViews[a.bufferView];

  if (testo.buffers[v.buffer].uri) {
    throw Error('ha i dati in un altro file: esporta in un unico .glb');
  }

  const salto = v.byteStride || passo * n;
  const da = (v.byteOffset || 0) + (a.byteOffset || 0);
  const k = a.normalized ? massimo : 1;
  const usati = campi || n;
  const fuori = new Array(a.count * usati);

  for (let j = 0; j < a.count; j++) {
    for (let c = 0; c < usati; c++) {
      fuori[j * usati + c] = corpo[leggi](da + j * salto + c * passo) / k;
    }
  }

  return fuori;
}

// matrici 4x4 per colonne, come nel formato
const per = (a, b) =>
  Array.from({ length: 16 }, (_, i) => {
    let s = 0;

    for (let k = 0; k < 4; k++) {
      s += a[(i % 4) + k * 4] * b[(i >> 2) * 4 + k];
    }

    return s;
  });

function matrice(nodo) {
  if (nodo.matrix) {
    return nodo.matrix;
  }

  const [x, y, z, w] = nodo.rotation || [0, 0, 0, 1];
  const [sx, sy, sz] = nodo.scale || [1, 1, 1];
  const [tx, ty, tz] = nodo.translation || [0, 0, 0];
  return [
    (1 - 2 * (y * y + z * z)) * sx,
    2 * (x * y + z * w) * sx,
    2 * (x * z - y * w) * sx,
    0,
    2 * (x * y - z * w) * sy,
    (1 - 2 * (x * x + z * z)) * sy,
    2 * (y * z + x * w) * sy,
    0,
    2 * (x * z + y * w) * sz,
    2 * (y * z - x * w) * sz,
    (1 - 2 * (x * x + y * y)) * sz,
    0,
    tx,
    ty,
    tz,
    1,
  ];
}

// trasposta dell'inversa della parte 3x3, a meno della lunghezza: gira bene le normali anche con
// scale diverse sui tre assi
function perNormali(m) {
  const [a, b, c, , d, e, f, , g, h, i] = m;
  const segno = Math.sign(a * (e * i - f * h) - d * (b * i - c * h) + g * (b * f - c * e)) || 1;
  return [
    e * i - f * h,
    f * g - d * i,
    d * h - e * g,
    c * h - b * i,
    a * i - c * g,
    b * g - a * h,
    b * f - c * e,
    c * d - a * f,
    a * e - b * d,
  ].map(v => v * segno);
}

const unita = (x, y, z) => {
  const l = Math.hypot(x, y, z);
  return l > 1e-12 ? [x / l, y / l, z / l] : [0, 1, 0];
};

// normali piatte, per i file esportati senza
function spigoli(p, indici) {
  const P = [];
  const N = [];

  for (let i = 0; i < indici.length; i += 3) {
    const [a, b, c] = [0, 1, 2].map(k => p.slice(indici[i + k] * 3, indici[i + k] * 3 + 3));
    const u = b.map((v, k) => v - a[k]);
    const w = c.map((v, k) => v - a[k]);
    const n = unita(
      u[1] * w[2] - u[2] * w[1],
      u[2] * w[0] - u[0] * w[2],
      u[0] * w[1] - u[1] * w[0],
    );
    P.push(...a, ...b, ...c);
    N.push(...n, ...n, ...n);
  }

  return { P, N };
}

function materiale({ testo, corpo }, i) {
  const m = testo.materials?.[i] || {};
  const base = m.pbrMetallicRoughness || {};
  const [r, g, b, a] = base.baseColorFactor || [1, 1, 1, 1];
  const opaco = !m.alphaMode || m.alphaMode === 'OPAQUE';
  const fuori = {
    nome: m.name || '',
    colore: [r, g, b],
    opaco: opaco ? 1 : a,
    buchi: m.alphaMode === 'MASK' ? (m.alphaCutoff ?? 0.5) : 0,
    metallo: base.metallicFactor ?? 1,
    ruvido: base.roughnessFactor ?? 1,
    luce: m.emissiveFactor || [0, 0, 0],
  };
  const t = testo.textures?.[base.baseColorTexture?.index];
  const foto = testo.images?.[t?.source ?? t?.extensions?.EXT_texture_webp?.source];

  if (foto?.bufferView !== undefined) {
    const v = testo.bufferViews[foto.bufferView];
    const da = v.byteOffset || 0;
    fuori.foto = { tipo: foto.mimeType, dati: corpo.subarray(da, da + v.byteLength) };
  } else if (foto) {
    // immagine a parte: la può usare solo un materiale del gioco, che ha già la sua
    fuori.fuori = foto.uri;
  }

  return fuori;
}

// Rende [{ materiale, p, n, u, c, ix, uv: numero della mappa }], una voce per oggetto e materiale
function leggi(dati) {
  const file = apri(dati);
  const { testo } = file;
  const pezzi = [];

  const visita = (i, sopra) => {
    const nodo = testo.nodes[i];
    const m = per(sopra, matrice(nodo));

    if (nodo.mesh !== undefined) {
      const nm = perNormali(m);
      const rovescio =
        m[0] * (m[5] * m[10] - m[6] * m[9]) -
          m[4] * (m[1] * m[10] - m[2] * m[9]) +
          m[8] * (m[1] * m[6] - m[2] * m[5]) <
        0;

      for (const q of testo.meshes[nodo.mesh].primitives) {
        // punti e linee sciolte non si vedono nel gioco
        if ((q.mode ?? 4) < 4) {
          continue;
        }

        if ((q.mode ?? 4) > 4) {
          throw Error('ha strisce di triangoli: riesportalo da Blender');
        }

        const A = q.attributes;
        let p = numeri(file, A.POSITION);
        let ix = q.indices === undefined ? p.map((_, j) => j).slice(0, p.length / 3) : [];

        if (q.indices !== undefined) {
          ix = numeri(file, q.indices);
        }

        let n = A.NORMAL === undefined ? null : numeri(file, A.NORMAL);
        const mappa = testo.materials?.[q.material]?.pbrMetallicRoughness?.baseColorTexture;
        const uv = 'TEXCOORD_' + (mappa?.texCoord || 0);
        let u = A[uv] === undefined ? null : numeri(file, A[uv]);
        let c = A.COLOR_0 === undefined ? null : numeri(file, A.COLOR_0);

        // sempre quattro numeri: rosso, verde, blu e quanto è pieno
        if (c && testo.accessors[A.COLOR_0].type === 'VEC3') {
          c = Array.from({ length: (c.length / 3) * 4 }, (_, j) =>
            j % 4 < 3 ? c[(j >> 2) * 3 + (j % 4)] : 1,
          );
        }

        if (!n) {
          const sciogli = (v, k) =>
            v && ix.flatMap(j => Array.from({ length: k }, (_, e) => v[j * k + e]));
          u = sciogli(u, 2);
          c = sciogli(c, 4);
          ({ P: p, N: n } = spigoli(p, ix));
          ix = p.map((_, j) => j).slice(0, p.length / 3);
        }

        for (let j = 0; j < p.length; j += 3) {
          const [x, y, z] = [p[j], p[j + 1], p[j + 2]];
          const [a, b, d] = [n[j], n[j + 1], n[j + 2]];

          for (let k = 0; k < 3; k++) {
            p[j + k] = m[k] * x + m[4 + k] * y + m[8 + k] * z + m[12 + k];
          }

          const w = [0, 1, 2].map(k => nm[k] * a + nm[3 + k] * b + nm[6 + k] * d);
          [n[j], n[j + 1], n[j + 2]] = unita(...w);
        }

        if (rovescio) {
          for (let j = 0; j < ix.length; j += 3) {
            [ix[j], ix[j + 1]] = [ix[j + 1], ix[j]];
          }
        }

        // nel formato l'immagine parte dall'alto, nel gioco dal basso
        for (let j = 1; u && j < u.length; j += 2) {
          u[j] = 1 - u[j];
        }

        if (![...p, ...(u || [])].every(Number.isFinite)) {
          throw Error(`l'oggetto "${nodo.name || i}" ha punti senza coordinate valide`);
        }

        pezzi.push({ materiale: materiale(file, q.material), p, n, u, c, ix });
      }
    }

    for (const f of nodo.children || []) {
      visita(f, m);
    }
  };

  const scena = testo.scenes?.[testo.scene || 0];

  for (const i of scena?.nodes || []) {
    visita(i, [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
  }

  return pezzi;
}

module.exports = { leggi };
