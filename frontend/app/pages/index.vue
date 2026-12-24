<script setup lang="ts">
const { activityCards, isSectionVisible, sectionSummary } = usePublicContent();

// Eight samples per lobe keep the seal smooth at every size.
const edge = Array.from({ length: 192 }, (_, i) => {
  const angle = i * Math.PI / 96;
  const radius = 48.6 + 1.4 * Math.cos(24 * angle);
  return [(50 + radius * Math.sin(angle)), (50 - radius * Math.cos(angle))]
    .map(value => value.toFixed(2) + "%").join(" ");
});
const seal = 'polygon(' + edge.join(',') + ')';
</script>

<template>
  <div id="inici" :style="{ '--seal': seal }">
    <section class="hero">
      <div class="top">
        <div>
          <h1>Un esplai per viure i conviure</h1>
          <p>{{ sectionSummary("home", "Jocs, tallers, excursions i colònies a la Parròquia del Sant Esperit de Terrassa.") }}</p>
          <div class="acts">
            <NuxtLink v-if="isSectionVisible('saturdays')" class="signup" to="/inscripcions">Inscriu-te a l’esplai</NuxtLink>
            <a v-if="isSectionVisible('saturdays')" href="#dissabtes">Com és un dissabte?</a>
            <a v-else href="#activitats">Descobreix les activitats</a>
          </div>
        </div>
<div class="seal">
<svg class="art" viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Il·lustració: tres infants amb fulard que saluden davant d'una tenda">
<path fill="#dfe9fb" d="M0 0h400v400H0z"/>
<circle cx="292" cy="112" r="40" fill="#ffc27f"/>
<path d="M0 220q90-80 190-40t210-20v240H0z" fill="#a9c0ea"/>
<path d="M0 268q120-50 230-10t170-20v162H0z" fill="#4f7cc9"/>
<use href="#t" x="14" y="150" width="220" height="144" style="--a:#ffc27f;--b:#ff7a35"/>
<path d="M0 292q200-26 400 0v108H0z" fill="#0b4fae"/>
<use href="#k" x="74" y="142" width="92" height="184" color="#fff" style="--s:#8d5a3a;--h:#23150e;--f:#ff7a35"/>
<use href="#k" x="154" y="116" width="106" height="212" color="#ff7a35" style="--s:#f6d0b1;--h:#d99a3d;--f:#fff"/>
<use href="#k" x="250" y="150" width="88" height="176" color="#ffc27f" style="--s:#f2c19c;--h:#6b3d1f;--f:#0b4fae"/>
</svg>
<span class="b05" aria-hidden="true">
<img src="/logo.svg" alt="">
</span>
</div>
</div>
<svg class="land" viewBox="0 96 1200 324" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
<defs>
<symbol id="k" viewBox="0 0 80 160" overflow="visible">
<path d="M31 100v46M49 100v46" stroke="var(--s)" stroke-width="10" stroke-linecap="round"/>
<path d="M25 148h12M45 148h12" stroke="#fff" stroke-width="9" stroke-linecap="round"/>
<path d="M22 88h36l3 32H43l-3-12-3 12H19z" fill="#0b2a63"/>
<path d="M25 62L8 30M55 62l17-32" stroke="var(--s)" stroke-width="9" stroke-linecap="round"/>
<path d="M27 52h26q9 2 8 14l-2 28H21l-2-28q-1-12 8-14z" fill="currentColor"/>
<path d="M48 52h5q9 2 8 14l-2 28H48z" fill="#0b2a63" opacity=".16"/>
<circle cx="40" cy="30" r="18" fill="var(--s)"/>
<path d="M21 31q-2-23 19-23t19 23q-7-3-11-11-9 9-27 11z" fill="var(--h)"/>
<path d="M33 33v2M47 33v2" stroke="#2a1a12" stroke-width="3.5" stroke-linecap="round"/>
<path d="M34 40q6 6 12 0" stroke="#2a1a12" stroke-width="2.5" fill="none" stroke-linecap="round"/>
<path d="M26 51q14 8 28 0l-10 12 3 14-7-7-7 7 3-14z" fill="var(--f,#ff6a2b)"/>
</symbol>
<symbol id="t" viewBox="0 0 260 170" overflow="visible">
<path d="M0 165L105 10l50 0L260 165z" fill="var(--a)"/>
<path d="M105 10h50L260 165h-58z" fill="#0b2a63" opacity=".2"/>
<path d="M0 165L105 10l97 155z" fill="var(--b)"/>
<path d="M68 165L105 42l40 123z" fill="#0b2a63"/>
<path d="M105 42l40 123h-24z" fill="var(--a)"/>
</symbol>
</defs>
<path d="M0 260q110-60 190-50 60-70 120-72 30-30 78-28 44 0 62 34 80 10 130 62 90-34 170 4 120-46 220-6 110-30 230 20v200H0z" fill="#a9c0ea"/>
<path d="M310 138q30-30 78-28 44 0 62 34 80 10 130 62-60-8-110-30-60 10-90-30-30 14-70-8z" fill="#cfdcf6"/>
<path d="M0 312q200-70 430-26t420-14q190-34 350 18v130H0z" fill="#4f7cc9"/>
<use href="#t" x="90" y="216" width="236" height="154" style="--a:#ffc27f;--b:#ff7a35"/>
<use href="#t" x="392" y="262" width="150" height="98" style="--a:#fff;--b:#d8e4fb"/>
<path d="M0 372q300-40 620-20t580-8v80H0z" fill="#0b4fae"/>
</svg>

    </section>
    <section v-if="isSectionVisible('saturdays')" id="dissabtes" class="band blue">
      <div class="wrap split">
        <h2>Una tarda de dissabte</h2>
        <div>
          <strong>De 16:30 a 19:15 · Terrassa</strong>
          <p>{{ sectionSummary("saturdays", "Ens trobem per jugar, fer tallers i compartir una estona amb el grup.") }}</p>
          <NuxtLink to="/dissabtes">Coneix els dissabtes →</NuxtLink>
        </div>
      </div>
    </section>
    <section id="activitats" class="band">
      <div class="wrap">
        <h2>Què fem a l’esplai?</h2>
        <div class="cards">
          <NuxtLink v-for="activity in activityCards" :key="activity.title" :to="activity.to">
            <h3>{{ activity.title }} ↗</h3>
            <p>{{ activity.text }}</p>
          </NuxtLink>
        </div>
      </div>
    </section>
    <section v-if="isSectionVisible('summer-camp')" class="band blue wave">
      <div class="wrap split">
        <h2>I a l’estiu, de colònies</h2>
        <div>
          <p>{{ sectionSummary("summer-camp", "Uns dies per descobrir la natura, fer excursions i conviure fora de casa.") }}</p>
          <NuxtLink class="signup" to="/colonies">Descobreix les colònies</NuxtLink>
        </div>
      </div>
    </section>
    <section v-if="isSectionVisible('about')" class="band">
      <div class="wrap split">
        <h2>Fem pinya, fem 05</h2>
        <div>
          <p>{{ sectionSummary("about", "Som l’esplai de la Parròquia del Sant Esperit de Terrassa.") }}</p>
          <NuxtLink to="/qui-som">Qui som →</NuxtLink>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
h1, h2, h3, strong { font-family: Poppins, sans-serif; font-weight: 700; }
h1, h2 { line-height: 1.04; letter-spacing: -.04em; text-wrap: balance; }
h1 { font-size: clamp(44px, 7.3vw, 96px); }
h2 { font-size: clamp(36px, 5.4vw, 64px); }
h3 { font-size: 23px; }
p { font-size: clamp(18px, 1.7vw, 21px); margin: 18px 0 26px; text-wrap: pretty; }
a:not(.signup):not(.cards a) { text-decoration: underline; text-underline-offset: 5px; }
a:hover { text-decoration-color: #ff7a35; }
.hero { overflow: clip; }
.top, .split {
  display: grid;
  align-items: center;
  grid-template-columns: minmax(0, 1.12fr) minmax(0, 1fr);
  gap: 24px 4vw;
}
.top { position: relative; z-index: 1; width: min(90%, 1190px); margin: auto; padding-top: clamp(20px, 3vw, 44px); }
.acts { display: flex; align-items: center; flex-wrap: wrap; gap: 14px 24px; }
.seal { position: relative; aspect-ratio: 1; width: 100%; margin-bottom: max(-140px, -10vw); }
.seal::before, .art, .b05 { position: absolute; clip-path: var(--seal); }
.seal::before { content: ''; inset: 0; background: var(--sea); }
.art { inset: 3%; width: 94%; height: 94%; }
.b05 { width: 37%; aspect-ratio: 1; right: -1%; bottom: 3%; background: white; display: grid; place-items: center; }
.b05 img { width: 80%; }
.land { width: 100%; min-height: 150px; aspect-ratio: 1200/324; margin-bottom: -1px; }
.band { padding: clamp(60px, 8vw, 110px) 5%; position: relative; }
.wrap { max-width: 1200px; margin: auto; }
.blue { background: var(--sea); color: white; }
.wave::before {
  content: ''; position: absolute; inset: -11px 0 auto; height: 12px;
  background: radial-gradient(circle at 14px 14px, var(--sea) 13px, transparent 14px) 0 0/28px 12px;
}
.cards { display: grid; grid-template-columns: repeat(auto-fit,minmax(min(100%,260px),1fr)); gap: 30px; margin-top: 48px; }
.cards a { padding-top: 22px; border-top: 3px solid #ff7a35; }
.cards a:hover h3 { color: var(--sea); text-decoration: underline; }
@media (max-width: 720px) {
  .top, .split { grid-template-columns: 100%; }
  .seal { max-width: 400px; justify-self: center; }
}
</style>
