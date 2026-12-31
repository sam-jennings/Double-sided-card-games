"""Compare LIGHT FINGERS versions. Usage: python3 stash_sim.py PLAYERS
A = v0.1: one new card a round, results are safe.
B = v0.1 plus: a lone thief may take the new card or any banked card (banked values are visible).
C = three cards each on the table from the start; lone thief takes any one card, keeps it the same way up.
    Hidden sides score at the end. Bots don't talk: this checks structure, not fun."""
import random,itertools,math,collections,sys
CARDS=list(itertools.combinations(range(1,10),2))
def pick(ws,t=.6):
    m=max(ws); return random.choices(range(len(ws)),[math.exp((w-m)/t) for w in ws])[0]
def points(n,ok,val,move=.5):
    """threat, then clashing thieves may move to somebody nobody is on"""
    def aim(i,o): return o[pick([val(i,j) for j in o])]
    pt=[aim(i,[j for j in range(n) if j!=i and ok(j)]) for i in range(n)]
    c=collections.Counter(pt); new=[]
    for i in range(n):
        free=[j for j in range(n) if j!=i and ok(j) and c[j]==0]
        new.append(aim(i,free) if c[pt[i]]>1 and free and random.random()<move else pt[i])
    return new
def result(tot): m=max(tot); return tot.index(m) if tot.count(m)==1 else random.choice([i for i,x in enumerate(tot) if x==m])
def gameAB(n,B):
    H=4 if n<=9 else 3; d=random.sample(CARDS,36); hands=[d[i*H:i*H+H] for i in range(n)]; bank=[[] for _ in range(n)]; hist=[]
    for r in range(H):
        c=[h[r] if random.random()<.6 else h[r][::-1] for h in hands]
        def val(i,j): return max([5.]+(bank[j] if B else []))
        pt=points(n,lambda j:True,val); by=collections.Counter(pt); gain=[[] for _ in range(n)]
        for o in range(n):
            if by[o]==0: gain[o].append(c[o][0])
            elif by[o]>1: gain[o].append(c[o][1])
            else:
                t=pt.index(o); best=max(bank[o],default=0)
                if B and best>5: bank[o].remove(best); gain[t].append(best); gain[o].append(c[o][0])
                else: gain[t].append(c[o][1])
        for i in range(n): bank[i]+=gain[i]
        hist.append([sum(b) for b in bank])
    return hist,None
def gameC(n,R,T,decoy,smart=None,learn=False,K=3,know=None):
    """decoy[i]: chance that player i sets one of three cards the 'wrong' way round as bait. T: learned E[hidden|shown]."""
    d=random.sample(CARDS,36); st=[]
    for i in range(n):
        h=[list(x) for x in d[i*K:i*K+K]]          # [shown,hidden], bigger side hidden
        if random.random()<decoy[i]:
            b=min(h,key=lambda x:x[1]-x[0]); b.reverse()      # cheapest bait
        st.append(h)
    start=[sum(x[1] for x in h) for h in st]; hist=[]; known=[dict() for _ in range(n)]; sec=0
    for r in range(R):
        def cv(i,x): return known[i][id(x)] if (know is None or i in know) and id(x) in known[i] else (T[x[0]] if smart is None or i in smart else 5)
        def val(i,j): return max(cv(i,x) for x in st[j])
        pt=points(n,lambda j:len(st[j])>0,val); by=collections.Counter(pt); mv=[]
        for o in range(n):
            if by[o]==1:
                t=pt.index(o); x=max(st[o],key=lambda x:cv(t,x)+random.random()*.01); mv.append((o,t,x))
        for o,t,x in mv:
            if learn: T[x[0]]+=.02*(x[1]-T[x[0]])
            st[o].remove(x); known[o][id(x)]=x[1]; known[t][id(x)]=x[1]
            st[t].append(x)
        hist.append([sum(x[1] for x in s) for s in st])
        sec+=sum(any(id(x) in known[k] for k in range(n) if x not in st[k]) for s in st for x in s)/(K*n)
    return hist,(start,[len(s) for s in st],sec/R)
def corr(a,b):
    ma,mb=sum(a)/len(a),sum(b)/len(b); return sum((x-ma)*(y-mb) for x,y in zip(a,b))/math.sqrt(sum((x-ma)**2 for x in a)*sum((y-mb)**2 for y in b)+1e-9)
def report(nm,f,G=3000):
    tie=lead=0; lo=mid=hi=0; close=0; z=0; ex=[]
    for _ in range(G):
        h,x=f(); s=sorted(h[-1]); tie+=s[-1]==s[-2]; w=result(h[-1]); p=h[-2]; lead+=p[w]==max(p)
        lo+=s[0]; mid+=s[len(s)//2]; hi+=s[-1]; z+=s[0]==0
        if x: ex.append((corr(x[0],h[-1]),sum(k==0 for k in x[1]),x[2],max(x[1])))
    o=[round(v/G,2) for v in(lo,mid,hi)]
    print(f'{nm}: low/mid/top {o} tie {tie/G:.2f} | leader before last round wins {lead/G:.2f} | someone on zero {z/G:.2f}',end='')
    if ex: print(' | luck of deal corr %.2f, players left with no cards %.1f, cards whose secret a rival knows %.2f, biggest pile %.1f'%tuple(sum(e[k] for e in ex)/len(ex) for k in range(4)))
    else: print()

if __name__=='__main__':
    n=int(sys.argv[1]); what=sys.argv[2]; random.seed(n)
    def train(pop,R=4):
        T={k:5. for k in range(1,10)}
        for _ in range(1500): gameC(n,R,T,[pop]*n,learn=True)
        return T
    if what=='main':
        report(f'{n}p A',lambda:gameAB(n,False)); report(f'{n}p B',lambda:gameAB(n,True))
        for R in(3,4,5):
            T=train(.3,R); report(f'{n}p C {R} rounds',lambda:gameC(n,R,T,[.3]*n))
        T=train(.3); G=4000
        def edge(**k):
            a=b=0
            for _ in range(G): s=gameC(n,4,T,[.3]*n,**k)[0][-1]; a+=s[0]; b+=sum(s[1:])/(n-1)
            return round(a/b,2)
        print('   lone card-reader',edge(smart={0},know=set()),'| who also remembers cards they have seen',edge(smart={0},know={0}))
    else:
        pop=float(what); T=train(pop); e=[]; G=8000
        for me in(0,1):
            v=[gameC(n,4,T,[me]+[pop]*(n-1))[0][-1][0] for _ in range(G)]; e.append(sum(v)/G)
        sd=math.sqrt(sum((x-e[1])**2 for x in v)/G)*math.sqrt(2/G)
        print(f'{n}p bait used by {pop:.0%} of others: bait gains {e[1]-e[0]:+.2f} (+/-{2*sd:.2f}) points | shown->hidden',{k:round(x,1) for k,x in T.items()})
