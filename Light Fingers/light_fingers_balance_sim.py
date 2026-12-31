"""LIGHT FINGERS v0.2 balance. Usage: python3 light_fingers_balance_sim.py PLAYERS
Variant 'card': thieves point at a card, so only thieves on the SAME card block each other. Bots don't talk."""
import random,itertools,math,collections,sys
CARDS=list(itertools.combinations(range(1,10),2))
def pick(ws,t=.6):
    m=max(ws); return random.choices(range(len(ws)),[math.exp((w-m)/t) for w in ws])[0]
def game(n,R,T,move=.5,variant='player',learn=False,luck=()):
    """players in `luck` choose targets and cards at random"""
    d=random.sample(CARDS,3*n); st=[]
    for i in range(n):
        h=[list(x) for x in d[i*3:i*3+3]]
        if random.random()<.3: min(h,key=lambda x:x[1]-x[0]).reverse()
        st.append(h)
    start=[sum(x[1] for x in h) for h in st]; known=[{} for _ in range(n)]; steals=0; robbed=[0]*n; prev=None
    for r in range(R):
        if r==R-1: prev=[sum(x[1] for x in h) for h in st]
        V=lambda i,x:0 if i in luck else known[i].get(id(x),T[x[0]])
        def opts(i): return [(j,None) for j in range(n) if j!=i and st[j]] if variant=='player' else [(j,x) for j in range(n) if j!=i for x in st[j]]
        def val(i,o): return max(V(i,x) for x in st[o[0]]) if o[1] is None else V(i,o[1])
        key=lambda o:(o[0],id(o[1]))
        def aim(i,os): return os[pick([val(i,o) for o in os])]
        pt=[aim(i,opts(i)) for i in range(n)]; c=collections.Counter(map(key,pt)); new=[]
        for i in range(n):
            free=[o for o in opts(i) if c[key(o)]==0]
            new.append(aim(i,free) if c[key(pt[i])]>1 and free and random.random()<move else pt[i])
        c=collections.Counter(map(key,new)); mv=[]; hit=set()
        for i,o in enumerate(new):
            if c[key(o)]==1:
                x=o[1] or max(st[o[0]],key=lambda x:V(i,x)+random.random()*.01); mv.append((o[0],i,x)); hit.add(o[0])
        for v,t,x in mv:
            if learn: T[x[0]]+=.02*(x[1]-T[x[0]])
            st[v]=[y for y in st[v] if y is not x]; st[t].append(x); known[v][id(x)]=known[t][id(x)]=x[1]
        for v in hit: robbed[v]+=1
        steals+=len(mv)/n/R
    return start,prev,[sum(x[1] for x in h) for h in st],[len(h) for h in st],steals,robbed
def winner(tot,cnt):
    m=max(zip(tot,cnt)); w=[i for i in range(len(tot)) if (tot[i],cnt[i])==m]; return w
def run(n,R=4,G=4000,label='',**k):
    T={s:5. for s in range(1,10)}
    for _ in range(800): game(n,R,T,learn=True,**{a:b for a,b in k.items() if a!='luck'})
    seat=[0]*n; third=[0,0,0]; cnt3=[0,0,0]; c=collections.Counter(); lo=mid=hi=0
    for _ in range(G):
        s,p,f,k2,stl,rob=game(n,R,T,**k); w=winner(f,k2)
        for i in w: seat[i]+=1/len(w)
        order=sorted(range(n),key=lambda i:s[i]+random.random()*.1)
        q=n//3
        for g,idx in((0,order[:q]),(2,order[-q:])):
            cnt3[g]+=len(idx); third[g]+=sum(1/len(w) for i in idx if i in w)
        q=sorted(f); lo+=q[0]; mid+=q[n//2]; hi+=q[-1]
        c['shared']+=len(w)>1; c['zero']+=q[0]==0; c['zeros']+=f.count(0); c['lead']+=sum(p[i]==max(p) for i in w)/len(w); c['steal']+=stl; c['every']+=max(rob)==R; c['close']+=q[-1]-q[-2]<=5
    g=lambda k:c[k]/G
    print(f"{n:2}p {label:13} R{R} seat win% {100*min(seat)/G:.1f}-{100*max(seat)/G:.1f} (fair {100/n:.1f}) | weak/strong deal win% {100*third[0]/cnt3[0]:.1f}/{100*third[2]/cnt3[2]:.1f} | low/mid/top {lo/G:.0f}/{mid/G:.0f}/{hi/G:.0f} | shared win {g('shared'):.3f} | on zero: game {g('zero'):.2f} | leader holds {g('lead'):.2f} | top two within 5 {g('close'):.2f} | thief succeeds {g('steal'):.2f} | robbed all rounds {g('every'):.2f}",flush=True)
    return T
if __name__=='__main__':
    n=int(sys.argv[1]); random.seed(n)
    T=run(n); run(n,3); run(n,label='point at card',variant='card'); run(n,label='few move',move=.2,G=2000); run(n,label='most move',move=.8,G=2000)
    a=b=0; G=4000
    for _ in range(G):
        s,p,f,k,_,_=game(n,4,T,luck={0}); w=winner(f,k); a+=(0 in w)/len(w)
    print(f"{n:2}p random-choice player wins {100*a/G:.1f}% (fair {100/n:.1f})")
