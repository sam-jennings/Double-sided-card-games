"""LIGHT FINGERS floor simulator. Usage: python3 light_fingers_sim.py PLAYERS [seed]
Rules modelled: v0.1. One deal; everyone shows one face; everyone points (threat), may move (for real).
0 pointers: owner scores the shown pip. 1: that thief scores the hidden pip. 2+: owner scores the hidden pip.
Bots do not talk, so this checks structure (ties, spread, automatic choices), not fun."""
import random, itertools, math, collections, sys
CARDS=list(itertools.combinations(range(1,10),2))
HAND=lambda n:4 if n<=9 else 3
def pick(ws,t=.35):
    m=max(ws); return random.choices(range(len(ws)),[math.exp((w-m)/t) for w in ws])[0]
class Learner:                       # learns what each face choice / shown sign is worth
    def __init__(s): s.V=collections.defaultdict(lambda:4.); s.T=collections.defaultdict(lambda:2.)
    def face(s,c,_): return c if pick([s.V[c],s.V[c[::-1]]])==0 else c[::-1]
    def want(s,j,shown,seen,hand): return s.T[shown[j]]
class Random_(Learner):
    def face(s,c,_): return c if random.random()<.5 else c[::-1]
    def want(s,*a): return 0
class Habit(Learner):                # a likely new player: hides the bigger side 3 times in 4, robs low-looking cards
    def face(s,c,_): return c if random.random()<.75 else c[::-1]
    def want(s,j,shown,seen,hand): return -.12*shown[j]
class Counter_(Learner):             # learned faces; points using which pairs are already gone
    def want(s,j,shown,seen,hand):
        a=shown[j]; o=[b for b in range(1,10) if b!=a and tuple(sorted((a,b))) not in seen and tuple(sorted((a,b))) not in hand]
        return sum(o)/len(o)*.63 if o else 0
def play(P,learn=(),st=None,move=.5):
    n=len(P); H=HAND(n); d=CARDS[:]; random.shuffle(d); hands=[d[i*H:i*H+H] for i in range(n)]
    seen=set(); sc=[0]*n; robbed=[0]*n
    for r in range(H):
        c=[P[i].face(hands[i][r],r) for i in range(n)]; sh=[x[0] for x in c]
        def aim(i,opts): return opts[pick([P[i].want(j,sh,seen,hands[i]) for j in opts])]
        pt=[aim(i,[j for j in range(n) if j!=i]) for i in range(n)]
        cnt=collections.Counter(pt)
        new=[]
        for i in range(n):
            free=[j for j in range(n) if j!=i and cnt[j]==0]
            new.append(aim(i,free) if cnt[pt[i]]>1 and free and random.random()<move else pt[i])
        by=collections.Counter(new); own=[0]*n; th=[0]*n
        for o in range(n):
            if by[o]==0: own[o]=c[o][0]
            elif by[o]>1: own[o]=c[o][1]
            else: th[new.index(o)]=c[o][1]; robbed[o]+=1
        for i in range(n):
            sc[i]+=own[i]+th[i]
            if i in learn:
                P[i].V[c[i]]+=.006*(own[i]-P[i].V[c[i]]); P[i].T[sh[new[i]]]+=.006*(th[i]-P[i].T[sh[new[i]]])
        if st is not None:
            for o in range(n): st['fate%d'%min(2,by[o])]+=1/n
            st['r']+=1; st['zero']+=sum(own[i]+th[i]==0 for i in range(n))/n
        seen|={tuple(sorted(x)) for x in c}
    if st is not None: st['allrobbed']+=max(robbed)==H; st['g']+=1
    return sc
def edge(pop,hero,G,train=0):
    n=N
    for _ in range(train): play([pop]*(n-1)+[hero],(n-1,))
    a=b=0
    for _ in range(G): s=play([pop]*(n-1)+[hero]); a+=s[-1]; b+=sum(s[:-1])/(n-1)
    return round(a/b,2)
if __name__=='__main__':
    N=int(sys.argv[1]); random.seed(int(sys.argv[2]) if len(sys.argv)>2 else N); L=Learner()
    for _ in range(6000): play([L]*N,range(N))
    for nm,p in('learned',L),('habit',Habit()):
        st=collections.Counter(); tie=0; S=[]; G=4000
        for _ in range(G):
            s=play([p]*N,st=st); tie+=s.count(max(s))>1; S.append(sorted(s))
        print(N,'players',nm,'| fates none/one/two+',[round(st['fate%d'%k]/st['r'],2) for k in(0,1,2)],'| round with nothing',round(st['zero']/st['r'],2),'| low/mid/top score',[round(sum(x[i] for x in S)/G,1) for i in(0,N//2,-1)],'| tied top',round(tie/G,2),'| someone robbed every round',round(st['allrobbed']/G,2))
    mix=sum(.15<1/(1+math.exp((L.V[c]-L.V[c[::-1]])/.35))<.85 for c in CARDS)
    h=Habit()
    print('   cards with a real face choice',mix,'/36 | edge over habit table: random',edge(h,Random_(),4000),'learned',edge(h,Learner(),4000,8000),'counter among learned',edge(L,(lambda c:(setattr(c,'V',L.V),c)[1])(Counter_()),4000))
