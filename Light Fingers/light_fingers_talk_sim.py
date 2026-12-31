"""If one player's talk works, how much more do they win? Usage: python3 light_fingers_talk_sim.py PLAYERS
split:  when player 0 shares a target, each rival is talked off it with chance P.
rescue: when exactly one thief is on player 0, somebody else is talked onto player 0 with chance P.
secret: player 0 is told the truth about P of the other players' cards at the start.
These are assumptions about talk that works; they do not show how often real talk would."""
import random,sys,collections
import light_fingers_balance_sim as B
def game(n,T,split=0,rescue=0,secret=0,R=4):
    d=random.sample(B.CARDS,3*n); st=[]
    for i in range(n):
        h=[list(x) for x in d[i*3:i*3+3]]
        if random.random()<.3: min(h,key=lambda x:x[1]-x[0]).reverse()
        st.append(h)
    known=[{} for _ in range(n)]
    for h in st[1:]:
        for x in h:
            if random.random()<secret: known[0][id(x)]=x[1]
    for r in range(R):
        V=lambda i,x:known[i].get(id(x),T[x[0]]); val=lambda i,j:max(V(i,x) for x in st[j]); ok=lambda i:[j for j in range(n) if j!=i and st[j]]
        aim=lambda i,o:o[B.pick([val(i,j) for j in o])]
        pt=[aim(i,ok(i)) for i in range(n)]; c=collections.Counter(pt); new=[]
        for i in range(n):
            f=[j for j in ok(i) if c[j]==0]; new.append(aim(i,f) if c[pt[i]]>1 and f and random.random()<.5 else pt[i])
        if split:
            for i in range(1,n):
                if new[i]==new[0] and random.random()<split:
                    f=[j for j in ok(i) if j!=new[0]]
                    if f: new[i]=random.choice(f)
        if rescue and new.count(0)==1 and random.random()<rescue:
            new[random.choice([i for i in range(1,n) if new[i]!=0])]=0
        c=collections.Counter(new); mv=[(o,i,max(st[o],key=lambda x:V(i,x)+random.random()*.01)) for i,o in enumerate(new) if c[o]==1]
        for v,t,x in mv: st[v]=[y for y in st[v] if y is not x]; st[t].append(x); known[v][id(x)]=known[t][id(x)]=x[1]
    return [sum(x[1] for x in h) for h in st],[len(h) for h in st]
if __name__=='__main__':
    n=int(sys.argv[1]); random.seed(n); T={s:5. for s in range(1,10)}
    for _ in range(800): B.game(n,4,T,learn=True)
    out=[]
    for nm,k in(('nothing special',{}),('split 50%',{'split':.5}),('rescue 50%',{'rescue':.5}),('knows a quarter of secrets',{'secret':.25}),('split+rescue 50%',{'split':.5,'rescue':.5})):
        a=0
        for _ in range(5000): w=B.winner(*game(n,T,**k)); a+=(0 in w)/len(w)
        out.append(f'{nm} {100*a/5000:.1f}%')
    print(f'{n}p fair {100/n:.1f}% |',' | '.join(out))
