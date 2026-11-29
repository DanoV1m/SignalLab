"""V8 heap snapshot census for synthetic fixtures only. Do not upload raw snapshots."""
from collections import defaultdict
import json

def census(snapshot):
    meta=snapshot['snapshot']['meta']
    fields=meta['node_fields']
    types=meta['node_types'][fields.index('type')]
    nodes=snapshot['nodes']
    strings=snapshot['strings']
    stride=len(fields)
    assert len(nodes)%stride==0
    kind,name,size=(fields.index(k) for k in ('type','name','self_size'))
    totals=defaultdict(lambda:[0,0])
    named=defaultdict(lambda:[0,0])
    for i in range(0,len(nodes),stride):
        category=types[nodes[i+kind]]
        count=nodes[i+size]
        totals[category][0]+=1
        totals[category][1]+=count
        # Only known structural categories; no string contents or raw nodes exported.
        if category in ('object','array','closure','native'):
            key=category+': '+strings[nodes[i+name]][:100]
            named[key][0]+=1
            named[key][1]+=count
    return {'categories':dict(totals),'named':dict(named)}

def capture(cdp):
    chunks=[]
    def receive(event): chunks.append(event['chunk'])
    cdp.on('HeapProfiler.addHeapSnapshotChunk',receive)
    try:
        cdp.send('HeapProfiler.collectGarbage')
        cdp.send('HeapProfiler.takeHeapSnapshot',{'reportProgress':False})
        return census(json.loads(''.join(chunks)))
    finally:
        cdp.remove_listener('HeapProfiler.addHeapSnapshotChunk',receive)

def compare(a,b):
    def differences(key):
        old,new=a[key],b[key]
        rows=[]
        for k in sorted(old.keys()|new.keys()):
            x,y=old.get(k,[0,0]),new.get(k,[0,0])
            rows.append(dict(category=k,before_count=x[0],after_count=y[0],delta_count=y[0]-x[0],before_self_bytes=x[1],after_self_bytes=y[1],delta_self_bytes=y[1]-x[1]))
        return sorted(rows,key=lambda x:(-x['delta_self_bytes'],x['category']))
    return {'scope':'V8 snapshot shallow/self bytes by node type and selected structural names; not retained sizes or retaining paths','categories':differences('categories'),'largest_named_increases':differences('named')[:15]}
