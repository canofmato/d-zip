import json
import struct
import sys
from math import sin, cos, radians, isclose
from pathlib import Path

crystal = '--crystal' in sys.argv
model = 'crystal.glb' if crystal else 'keyboard.glb'
data = (Path(__file__).resolve().parents[2] / 'public/models' / model).read_bytes()
tilt = radians(5 if crystal else 0)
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
    assert isclose(bounds['max'][1], .235 if crystal else .3, abs_tol=1e-5), k
    bottom = bounds['min'][1]*cos(tilt) - bounds['max'][2]*sin(tilt)
    assert key['translation'][1] + bottom - .18 >= base[1], k
    normals = g['accessors'][primitive['attributes']['NORMAL']]
    for point, normal in zip(positions(bounds), positions(normals)):
        if point[1] > bounds['max'][1] - 1e-5:
            assert normal[1] > .99999, (k, normal)
    top = [abs(x) for x,y,z in positions(bounds) if y > bounds['max'][1] - 1e-5]
    assert isclose(bounds['max'][0] - max(top), .176 if crystal else .109, abs_tol=.001), k
    # Project the elevated back corners onto the deck along the camera ray.
    x, y, z = key['translation']
    rotation = key.get('rotation', [0,0,0,1])
    expected = [sin(tilt/2), 0, 0, cos(tilt/2)]
    assert all(isclose(a, b, abs_tol=1e-6) for a,b in zip(rotation, expected)), k
    assert abs(x)+bounds['max'][0] < base[0]-.18, k
    if crystal:
        assert z+bounds['min'][2] - .44*(y+bounds['max'][1]-base[1]) > -base[2]+.15, k
    else:
        assert z+bounds['min'][2] - .75*(y+bounds['max'][1]-base[1]) > -base[2]+.15, k
    rows.setdefault(z, set()).add((y, bounds['max'][1], bounds['max'][2]))
    assert z+bounds['max'][2] < base[2]-(.09 if crystal else .22), k
    if k != 'Space':
        assert nodes[key['children'][0]]['translation'][1] > bounds['max'][1] + .005
        assert nodes[key['children'][0]]['name'] == 'Legend_'+k
assert len(rows) == 4 and all(len(levels) == 1 for levels in rows.values())
assert 'KHR_materials_transmission' in g['extensionsUsed']
def triangles(n):
    return sum(g['accessors'][p['indices']]['count']//3 for p in g['meshes'][n['mesh']]['primitives'])
meshes = [n for n in nodes if 'mesh' in n]
print(len(data), 'bytes,', len(meshes), 'mesh nodes,', len(g['meshes']), 'meshes,', sum(map(triangles, meshes)), 'triangles')
