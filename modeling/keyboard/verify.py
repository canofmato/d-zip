import json
import struct
from pathlib import Path

data = (Path(__file__).resolve().parents[2] / 'public/models/keyboard.glb').read_bytes()
assert data[:4] == b'glTF'
g = json.loads(data[20:20+struct.unpack_from('<I', data, 12)[0]])
nodes = g['nodes']
by_name = {n['name']: n for n in nodes}
keys = list('QWERTYUIOPASDFGHJKLZXCVBNM') + 'Shift Backspace Ctrl Opt Cmd Space Period Enter'.split()
root = by_name['Keyboard_Root']
assert {nodes[i]['name'] for i in root['children']} == {'Keyboard_Body', *('Key_'+k for k in keys)}
body = g['meshes'][by_name['Keyboard_Body']['mesh']]['primitives'][0]
base = g['accessors'][body['attributes']['POSITION']]['max']
def positions(accessor):
    view = g['bufferViews'][accessor['bufferView']]
    offset = (28 + struct.unpack_from('<I', data, 12)[0] + view.get('byteOffset', 0)
              + accessor.get('byteOffset', 0))
    for i in range(accessor['count']):
        yield struct.unpack_from('<3f', data, offset+i*view.get('byteStride', 12))

rows = {}
for k in keys:
    key = by_name['Key_'+k]
    assert 'mesh' in key
    primitive = g['meshes'][key['mesh']]['primitives'][0]
    bounds = g['accessors'][primitive['attributes']['POSITION']]
    assert bounds['max'][1] - bounds['min'][1] >= .58, k
    assert key['translation'][1] + bounds['min'][1] - .18 >= .155, k
    normals = g['accessors'][primitive['attributes']['NORMAL']]
    for point, normal in zip(positions(bounds), positions(normals)):
        if point[1] > .2999:
            assert normal[1] > .99999, (k, normal)
    top = [abs(x) for x,y,z in positions(bounds) if y > .2999]
    assert .095 < bounds['max'][0] - max(top) < .12, k
    # Project the elevated back corners onto the deck along the camera ray.
    x, y, z = key['translation']
    assert key.get('rotation', [0,0,0,1]) == [0,0,0,1], k
    assert abs(x)+bounds['max'][0] < base[0]-.18, k
    assert z+bounds['min'][2] - .75*(y+bounds['max'][1]-base[1]) > -base[2]+.15, k
    rows.setdefault(z, set()).add((y, bounds['max'][1], bounds['max'][2]))
    assert z+bounds['max'][2] < base[2]-.22, k
    if k != 'Space':
        assert nodes[key['children'][0]]['translation'][1] > bounds['max'][1] + .005
        assert nodes[key['children'][0]]['name'] == 'Legend_'+k
assert len(rows) == 4 and all(len(levels) == 1 for levels in rows.values())
assert 'KHR_materials_transmission' in g['extensionsUsed']
def triangles(n):
    return sum(g['accessors'][p['indices']]['count']//3 for p in g['meshes'][n['mesh']]['primitives'])
meshes = [n for n in nodes if 'mesh' in n]
print(len(data), 'bytes,', len(meshes), 'mesh nodes,', len(g['meshes']), 'meshes,', sum(map(triangles, meshes)), 'triangles')
