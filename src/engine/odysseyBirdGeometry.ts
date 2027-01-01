import * as THREE from 'three';

// Sampled contours from OdysseyBird.svg in illustration coordinates (Y down).
// In each group the first outline is solid. Subsequent outlines are apertures.
interface Course {
  id: string;
  z: number;
  bevel: number;
  profile: [number, number][][];
}
const courses: Course[] = [
  { id: 'orbit', z: 0.3, bevel: 12, profile: [[[934,532],[1023,484],[1106,447],[1189,425],[1280,420],[1344,429],[1400,448],[1450,477],[1491,516],[1524,563],[1547,617],[1562,679],[1566,746],[1564,810],[1553,872],[1535,933],[1512,991],[1453,1099],[1388,1191],[1331,1257],[1268,1317],[1203,1368],[1134,1412],[1064,1446],[993,1472],[922,1488],[853,1493],[780,1486],[713,1464],[654,1430],[605,1384],[565,1329],[537,1265],[522,1194],[520,1118],[529,1054],[544,993],[566,936],[593,883],[661,783],[745,691],[836,606]],[[994,562],[863,664],[806,720],[753,782],[692,877],[647,969],[621,1055],[612,1130],[616,1196],[629,1256],[652,1307],[683,1351],[720,1387],[763,1413],[810,1429],[861,1434],[923,1427],[988,1407],[1054,1375],[1120,1332],[1185,1280],[1246,1221],[1304,1154],[1355,1082],[1401,975],[1430,867],[1442,762],[1433,663],[1422,617],[1406,576],[1385,540],[1360,511],[1331,488],[1298,472],[1262,463],[1223,462],[1165,472],[1107,495]]] },
  { id: 'breast', z: 0.56, bevel: 8, profile: [[[624,1267],[659,1203],[709,1141],[769,1083],[832,1036],[862,1003],[879,942],[885,891],[880,846],[866,808],[844,774],[816,745],[745,692],[858,520],[909,529],[965,547],[1007,573],[1047,604],[1079,638],[1098,672],[1118,723],[1139,759],[1159,782],[1180,794],[1202,795],[1226,788],[1278,756],[1504,723],[1534,738],[1507,775],[1451,795],[1423,807],[1367,851],[1326,897],[1295,948],[1270,1007],[1232,1082],[1002,1143],[930,1155],[771,1203]]] },
  { id: 'raisedWing', z: 0.91, bevel: 6, profile: [[[387,375],[535,409],[687,452],[827,504],[886,533],[936,564],[986,611],[1001,635],[1009,662],[1007,723],[982,798],[932,901],[859,1007],[872,965],[874,923],[867,882],[852,841],[806,763],[745,692],[661,607],[573,528]]] },
  { id: 'head', z: 0.92, bevel: 5, profile: [[[963,547],[1056,594],[1085,624],[1107,668],[1145,742],[1169,769],[1200,783],[1228,782],[1255,763],[1298,728],[1342,704],[1388,691],[1438,688],[1499,701],[1524,717],[1537,741],[1477,740],[1425,746],[1375,763],[1321,795],[1281,814],[1241,821],[1159,829],[1109,840],[1054,860],[1001,889],[956,924],[1009,827],[1038,747],[1043,680],[1028,622],[1000,580]]] },
  { id: 'beak', z: 0.99, bevel: 6, profile: [[[1521,717],[1665,713],[1664,717],[1507,776],[1532,741],[1531,728]]] },
  { id: 'nearWing', z: 1, bevel: 20, profile: [[[889,1043],[951,972],[989,942],[1031,916],[1077,895],[1127,881],[1180,875],[1237,878],[1243,927],[1259,977],[1287,1028],[1325,1081],[1363,1141],[1396,1212],[1421,1291],[1441,1375],[1464,1547],[1464,1703],[1459,1737],[1456,1741],[1451,1738],[1310,1526],[1139,1300],[1011,1158]]] },
  { id: 'tail', z: 0.85, bevel: 5, profile: [[[240,1313],[531,1170],[832,1036],[723,1135],[677,1191],[644,1251],[790,1196],[935,1153],[799,1215],[644,1295],[481,1395],[319,1515],[438,1405],[553,1309],[607,1246],[615,1226],[613,1213],[601,1206],[582,1205],[525,1216],[378,1260]]] },
];

/** Wall-mounted, open-backed stone relief. Width along X, up +Y, front +Z.
 *  Origin at the centre of the rear footprint. Units in metres. */
export function createOdysseyBirdGeometry(diameter: number, depth: number, lowPoly = false): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const scale = diameter / 1425;
  function vertex(p: THREE.Vector2, z: number) {
    positions.push(p.x * scale, p.y * scale, z);
    uvs.push(p.x / 1425 + 0.5, p.y / 1425 + 0.5);
    return positions.length / 3 - 1;
  }
  for (const course of courses) {
    const high = course.z * depth;
    const shoulder = high - Math.min(high * 0.58, course.bevel * scale * 1.16);
    const caps = course.profile.map((outline, hole) => {
      const rim = outline.map(([x, y]) => new THREE.Vector2(x - 952.5, 1058 - y));
      if (THREE.ShapeUtils.isClockWise(rim) !== (hole > 0)) rim.reverse();
      const n = rim.length;
      const top = rim.map((p, i) => {
        const a = p.clone().sub(rim[(i + n - 1) % n]!);
        const b = rim[(i + 1) % n]!.clone().sub(p);
        const limit = Math.min(a.length(), b.length()) * 0.32;
        a.normalize();
        b.normalize();
        const inward = new THREE.Vector2(-a.y - b.y, a.x + b.x);
        return inward.multiplyScalar(course.bevel / Math.max(0.001, 1 + a.dot(b)))
          .clampLength(0, limit).add(p);
      });
      // Duplicate edge vertices to keep the arris crisp. Share only along smooth arcs.
      function band(lower: THREE.Vector2[], bottom: number, upper: THREE.Vector2[], height: number) {
        const base = positions.length / 3;
        for (let i = 0; i < n; i++) {
          vertex(lower[i]!, bottom);
          vertex(upper[i]!, height);
        }
        for (let i = 0; i < n; i++) {
          const j = base + i * 2;
          const k = base + ((i + 1) % n) * 2;
          indices.push(j, k, k + 1, j, k + 1, j + 1);
        }
      }
      if (lowPoly) {
        // The same profile and front face, with a single sloped band on smaller devices.
        band(rim, 0, top, high);
      } else {
        band(rim, 0, rim, shoulder);
        band(rim, shoulder, top, high);
      }
      return top;
    });
    const base = positions.length / 3;
    const faces = THREE.ShapeUtils.triangulateShape(caps[0]!, caps.slice(1));
    for (const rim of caps) for (const p of rim) vertex(p, high);
    for (const f of faces) indices.push(base + f[0]!, base + f[1]!, base + f[2]!);
  }
  const g = new THREE.BufferGeometry();
  g.name = 'OdysseyBirdRelief';
  g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  g.setIndex(indices);
  g.computeVertexNormals();
  g.computeBoundingBox();
  g.computeBoundingSphere();
  return g;
}
