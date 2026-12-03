// Escenas del deck v3b: qué hace cada pantalla (laptop «lap», celular «tel»…) al entrar y en cada clic.
// Coordenadas en píxeles de la captura [x, y, ancho, alto]; deck.js las lleva a la pantalla.
// img: cambia a otra vista real (ref: su ancho, si cambia) · baja: desplaza la captura · aro: marca la zona con el número
// de la llamada · mostrar: hace aparecer un dispositivo con data-desde.
window.ESCENAS = {
  'portada': {
    inicio: [{ d: 'tel', baja: 0, ms: 1200 }],
  },
  'hub-socios': {
    // Ficha 360° ficticia (herramientas/ficha_socio.html → img/hub-ficha.png, 1760 px)
    pasos: [
      [{ d: 'lap', aro: [120, 298, 570, 142] }],    // 1 · cuánto da y desde cuándo (≈ USD 1 M al año)
      [{ d: 'lap', aro: [140, 838, 1096, 70] }],    // 2 · upgrade del aporte (ticket ×1,5 · ×7)
      [{ d: 'lap', aro: [892, 476, 340, 50] }],     // 3 · el mes cuadrado en 2 min
    ],
  },
  'summer-vision': {
    inicio: [{ d: 'lap', baja: 200, ms: 1000 }, { d: 'tel', baja: 700 }],
    pasos: [
      [{ d: 'lap', baja: 520, aro: [101, 960, 1471, 82] }, { d: 'tel', img: 'img/su-m-paso.png', baja: 0 }],
      [{ d: 'tel', img: 'img/su-m-viaje.png', baja: 1360, aro: [33, 1527, 712, 484], dentro: true }],
      [{ mostrar: '3' }],
    ],
  },
  'summer-impacto': {
    inicio: [{ d: 'lap', baja: 423, ms: 900 }],
    pasos: [
      [{ d: 'lap', baja: 423, aro: [229, 765, 1204, 380] }],
      [{ d: 'tel', img: 'img/martina-analitica-m.png', baja: 1200, aro: [36, 1470, 708, 300] }],
      [{ d: 'tel', baja: 4500, aro: [69, 5630, 306, 108] }],
    ],
  },
  'indicadores': {
    inicio: [{ d: 'lap', baja: 0 }],
    pasos: [
      [{ d: 'lap', aro: [945, 31, 162, 36] }, { d: 'lap', aro: [113, 285, 293, 90], limpiar: false }],
      [{ d: 'lap', aro: [113, 412, 1214, 267] }],
      [{ d: 'lap', baja: 252, aro: [113, 1062, 1214, 57] }],
      [],
    ],
  },
  'dos-caminos': {
    pasos: [
      [{ d: 'kit', aro: [857, 329, 571, 461] }],
      [{ d: 'lab', aro: [150, 891, 817, 94] }],
      [],
    ],
  },
};
