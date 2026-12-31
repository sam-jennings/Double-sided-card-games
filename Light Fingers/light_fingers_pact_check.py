# Table pact: everyone points at X with high sides showing; one traitor robs someone else instead. Also: best response vs a table that always hides the bigger side.
import random
from light_fingers_sim import *
random.seed(3); G=20000; n=9; keep=tr=vic=0
for _ in range(G):
    d=random.sample(CARDS,n); sh=[c[1] for c in d]; hi=[c[0] for c in d]
    keep+=sh[1]; tr+=sh[1]+hi[2]; vic+=0
print('pact member scores',keep/G,'| traitor scores',tr/G,'| victim 0')
