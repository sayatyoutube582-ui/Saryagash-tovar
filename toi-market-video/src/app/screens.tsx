import React from 'react';
import {Camera, Check, ChevronLeft, Crown, Disc3, MapPin, Mic, MicVocal, Search, SlidersHorizontal, Sparkles, Users, Calendar, TrendingUp} from 'lucide-react';
import {C, FONT} from '../theme';
import {LogoMark} from '../components/Logo';
import {clamp, easeOut, prog} from '../lib/anim';
import {interpolate} from 'remotion';
import {A, AppTopBar, Badge, BayanIcon, Button, Chip, DombraIcon, Portrait, PortfolioThumb, Screen, Stars, StatusBar, TabBar, t} from './ui';

// Demo content used in every mockup (illustrative profiles, not real people).
export const HOSTS = [
  {name: 'Ерлан Сапаров', kind: 'host-m' as const, rating: 4.9, reviews: 128, price: '150 000', years: 8, events: 140, seed: 3},
  {name: 'Айгерім Жұмабаева', kind: 'host-f' as const, rating: 5.0, reviews: 96, price: '180 000', years: 6, events: 110, seed: 8},
  {name: 'Нұрлан Әбдіров', kind: 'host-m2' as const, rating: 4.8, reviews: 74, price: '120 000', years: 5, events: 85, seed: 5},
  {name: 'Дәулет Оспанов', kind: 'host-m3' as const, rating: 4.7, reviews: 52, price: '100 000', years: 4, events: 60, seed: 11},
];

const appear = (f: number, d: number, dur = 12) => {
  const p = prog(f, d, d + dur, easeOut);
  return {opacity: p, transform: `translateY(${(1 - p) * 24}px)`};
};

// ---------------------------------------------------------------- Splash
export const SplashScreen: React.FC<{f: number}> = ({f}) => {
  const p = prog(f, 0, 22);
  return (
    <Screen style={{background: `radial-gradient(circle at 50% 45%, ${C.navy700}, ${C.navy950} 70%)`}}>
      <div style={{position: 'absolute', top: 300, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22}}>
        <div style={{transform: `scale(${0.7 + 0.3 * p})`, opacity: p}}>
          <LogoMark size={130} draw={prog(f, 0, 26)} glow={p * 0.8} id="splash" />
        </div>
        <div style={{fontFamily: FONT.serif, fontWeight: 700, fontSize: 34, letterSpacing: '0.16em', color: C.goldLight, opacity: prog(f, 10, 24)}}>TOI MARKET</div>
        <div style={{...t(13, 500, A.muted, {letterSpacing: '0.2em'}), opacity: prog(f, 16, 30)}}>ТОЙ ҚЫЗМЕТТЕРІ</div>
      </div>
    </Screen>
  );
};

// ---------------------------------------------------------------- Home
const CATS = [
  {label: 'Асабалар', icon: <Mic size={24} color={A.gold} strokeWidth={1.7} />},
  {label: 'Әншілер', icon: <MicVocal size={24} color={A.gold} strokeWidth={1.7} />},
  {label: 'Баяншылар', icon: <BayanIcon size={26} />},
  {label: 'Домбырашылар', icon: <DombraIcon size={26} />},
  {label: 'DJ', icon: <Disc3 size={24} color={A.gold} strokeWidth={1.7} />},
  {label: 'Фото / Видео', icon: <Camera size={24} color={A.gold} strokeWidth={1.7} />},
];

export const HomeScreen: React.FC<{f: number; scroll?: number; highlightCat?: number}> = ({f, scroll = 0, highlightCat = -1}) => (
  <Screen>
    <StatusBar />
    <AppTopBar />
    <div style={{position: 'absolute', top: 104, left: 0, right: 0, bottom: 0, overflow: 'hidden'}}>
    <div style={{position: 'absolute', top: 8, left: 20, right: 20, transform: `translateY(${-scroll}px)`}}>
      <div style={appear(f, 0)}>
        <div style={t(14, 500, A.muted)}>Сәлеметсіз бе!</div>
        <div style={t(25, 800, A.text, {marginTop: 2, letterSpacing: '-0.02em'})}>Тойыңызға маман табыңыз</div>
      </div>
      <div style={{...appear(f, 4), marginTop: 16, display: 'flex', gap: 10}}>
        <div style={{flex: 1, height: 48, borderRadius: 14, background: A.surface, border: `1px solid ${A.strokeSoft}`, display: 'flex', alignItems: 'center', gap: 10, padding: '0 14px'}}>
          <Search size={18} color={A.muted} />
          <div style={t(14, 500, A.muted)}>Асаба, әнші, DJ іздеу…</div>
        </div>
        <div style={{width: 48, height: 48, borderRadius: 14, background: A.surface, border: `1px solid ${A.strokeSoft}`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
          <SlidersHorizontal size={18} color={A.gold} />
        </div>
      </div>
      <div style={{...appear(f, 7), marginTop: 12, display: 'flex', alignItems: 'center', gap: 6}}>
        <MapPin size={14} color={A.gold} />
        <div style={t(12.5, 600, A.goldLight)}>Сарыағаш ауданы</div>
      </div>
      <div style={{...appear(f, 9), marginTop: 18, display: 'flex', justifyContent: 'space-between', alignItems: 'baseline'}}>
        <div style={t(17, 800)}>Санаттар</div>
        <div style={t(12.5, 600, A.gold)}>Барлығы</div>
      </div>
      <div style={{marginTop: 10, display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10}}>
        {CATS.map((c, i) => {
          const hl = i === highlightCat;
          return (
            <div
              key={c.label}
              style={{
                ...appear(f, 11 + i * 2.5),
                height: 88,
                borderRadius: 16,
                background: hl ? `linear-gradient(160deg, rgba(214,178,94,0.22), ${A.card})` : A.card,
                border: `1px solid ${hl ? A.gold : A.stroke}`,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
              }}
            >
              <div style={{width: 40, height: 40, borderRadius: 12, background: 'rgba(214,178,94,0.10)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{c.icon}</div>
              <div style={t(11.5, 700, A.text)}>{c.label}</div>
            </div>
          );
        })}
      </div>
      <div style={{...appear(f, 26), marginTop: 22, display: 'flex', justifyContent: 'space-between', alignItems: 'baseline'}}>
        <div style={{display: 'flex', gap: 8, alignItems: 'center'}}>
          <div style={t(17, 800)}>TOP асабалар</div>
          <Crown size={16} color={A.gold} />
        </div>
        <div style={t(12.5, 600, A.gold)}>Барлығы</div>
      </div>
      <div style={{marginTop: 10, display: 'flex', gap: 10}}>
        {HOSTS.slice(0, 3).map((h, i) => (
          <div key={h.name} style={{...appear(f, 29 + i * 3), width: 128, flex: 'none', borderRadius: 16, background: A.card, border: `1px solid ${A.stroke}`, padding: 10, position: 'relative'}}>
            <Portrait kind={h.kind} size={108} seed={h.seed} radius={12} />
            <div style={{position: 'absolute', top: 16, left: 16}}>
              <Badge label="TOP" />
            </div>
            <div style={t(12.5, 700, A.text, {marginTop: 8, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'})}>{h.name}</div>
            <div style={{marginTop: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
              <Stars value={h.rating} size={11} />
              <div style={t(10.5, 600, A.muted)}>{h.price} ₸</div>
            </div>
          </div>
        ))}
      </div>
      <div style={{...appear(f, 38), marginTop: 22, display: 'flex', justifyContent: 'space-between', alignItems: 'baseline'}}>
        <div style={t(17, 800)}>Музыканттар</div>
        <div style={t(12.5, 600, A.gold)}>Барлығы</div>
      </div>
      <div style={{marginTop: 10, display: 'flex', flexDirection: 'column', gap: 10}}>
        {[
          {n: 'Бауыржан', r: 'Баяншы', k: 'bayan' as const, s: 21},
          {n: 'Асқар', r: 'Домбырашы', k: 'dombra' as const, s: 22},
          {n: 'Мадина', r: 'Әнші', k: 'singer' as const, s: 23},
        ].map((m, i) => (
          <div key={m.n} style={{...appear(f, 41 + i * 3), height: 64, borderRadius: 16, background: A.card, border: `1px solid ${A.strokeSoft}`, display: 'flex', alignItems: 'center', gap: 12, padding: '0 12px'}}>
            <Portrait kind={m.k} size={44} seed={m.s} />
            <div style={{flex: 1}}>
              <div style={t(14, 700)}>{m.n}</div>
              <div style={t(12, 500, A.muted)}>{m.r}</div>
            </div>
            <Stars value={4.8 + (i % 2) * 0.1} size={11} />
          </div>
        ))}
      </div>
    </div>
    </div>
    <TabBar active={0} />
  </Screen>
);

// ---------------------------------------------------------------- Host list + profile sheet
export const HostListScreen: React.FC<{f: number; scroll?: number; selected?: number; selectP?: number; sheetP?: number; chosenP?: number}> = ({
  f,
  scroll = 0,
  selected = -1,
  selectP = 0,
  sheetP = 0,
  chosenP = 0,
}) => (
  <Screen>
    <StatusBar />
    <div style={{position: 'absolute', top: 58, left: 16, right: 20, height: 44, display: 'flex', alignItems: 'center', gap: 10}}>
      <div style={{width: 38, height: 38, borderRadius: 19, background: A.surface, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        <ChevronLeft size={20} color={A.text} />
      </div>
      <div style={t(21, 800)}>Асабалар</div>
      <div style={{marginLeft: 'auto', ...t(12, 600, A.muted)}}>48 маман</div>
    </div>
    <div style={{position: 'absolute', top: 112, left: 16, display: 'flex', gap: 8, ...appear(f, 2)}}>
      <Chip label="Барлығы" active />
      <Chip label="Рейтинг" />
      <Chip label="Бағасы" />
      <Chip label="Сарыағаш" />
    </div>
    <div style={{position: 'absolute', top: 162, left: 16, right: 16, transform: `translateY(${-scroll}px)`, display: 'flex', flexDirection: 'column', gap: 12}}>
      {HOSTS.map((h, i) => {
        const sel = i === selected ? selectP : 0;
        return (
          <div
            key={h.name}
            style={{
              ...appear(f, 5 + i * 4, 14),
              borderRadius: 20,
              background: sel > 0 ? `linear-gradient(160deg, rgba(214,178,94,${0.2 * sel}), ${A.card} 60%)` : A.card,
              border: `1.5px solid ${sel > 0 ? `rgba(214,178,94,${0.3 + 0.7 * sel})` : A.strokeSoft}`,
              padding: 14,
              boxShadow: sel > 0 ? `0 10px 30px rgba(214,178,94,${0.18 * sel})` : undefined,
            }}
          >
            <div style={{display: 'flex', gap: 12, alignItems: 'center'}}>
              <Portrait kind={h.kind} size={64} seed={h.seed} radius={16} />
              <div style={{flex: 1, minWidth: 0}}>
                <div style={{display: 'flex', alignItems: 'center', gap: 6}}>
                  <div style={t(16, 800)}>{h.name}</div>
                  {i < 2 && <Badge label="TOP" />}
                </div>
                <div style={{display: 'flex', alignItems: 'center', gap: 6, marginTop: 4}}>
                  <Stars value={h.rating} size={12} />
                  <div style={t(12, 500, A.muted)}>· {h.reviews} пікір</div>
                </div>
                <div style={t(13, 700, A.goldLight, {marginTop: 4})}>{h.price} ₸-ден</div>
              </div>
            </div>
            <div style={{display: 'flex', gap: 8, marginTop: 12, alignItems: 'center'}}>
              {[0, 1, 2].map((k) => (
                <PortfolioThumb key={k} w={84} h={58} seed={h.seed * 10 + k} video={k === 0} />
              ))}
              <div style={{flex: 1, height: 58, borderRadius: 10, background: A.surface, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
                <div style={t(13, 800, A.gold)}>+{12 + i * 5}</div>
                <div style={t(9.5, 600, A.muted)}>Портфолио</div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
    <TabBar active={1} />
    {/* dim + bottom sheet profile */}
    {sheetP > 0 && selected >= 0 && <div style={{position: 'absolute', inset: 0, background: `rgba(3,6,18,${0.55 * sheetP})`, zIndex: 6}} />}
    {sheetP > 0 && selected >= 0 && <ProfileSheet h={HOSTS[selected]} p={sheetP} chosenP={chosenP} />}
  </Screen>
);

const ProfileSheet: React.FC<{h: (typeof HOSTS)[number]; p: number; chosenP: number}> = ({h, p, chosenP}) => (
  <div
    style={{
      position: 'absolute',
      left: 0,
      right: 0,
      bottom: 0,
      height: 560,
      transform: `translateY(${(1 - p) * 580}px)`,
      background: `linear-gradient(180deg, ${A.card2}, ${A.bg})`,
      borderTopLeftRadius: 28,
      borderTopRightRadius: 28,
      borderTop: `1px solid ${A.stroke}`,
      zIndex: 7,
      padding: '12px 20px 0',
    }}
  >
    <div style={{width: 40, height: 5, borderRadius: 3, background: 'rgba(255,255,255,0.25)', margin: '0 auto 16px'}} />
    <div style={{display: 'flex', gap: 14, alignItems: 'center'}}>
      <Portrait kind={h.kind} size={78} seed={h.seed} ring />
      <div>
        <div style={t(20, 800)}>{h.name}</div>
        <div style={t(13, 600, A.muted, {marginTop: 2})}>Асаба · Сарыағаш</div>
        <div style={{display: 'flex', gap: 6, marginTop: 6}}>
          <Badge label="TOP" />
          <Badge label="ҚАЗАҚ / ОРЫС ТІЛІ" tone="muted" />
        </div>
      </div>
    </div>
    <div style={{display: 'flex', marginTop: 18, borderRadius: 16, background: A.surface, border: `1px solid ${A.strokeSoft}`}}>
      {[
        [h.rating.toFixed(1), 'Рейтинг'],
        [`${h.events}+`, 'Той'],
        [`${h.years} жыл`, 'Тәжірибе'],
      ].map(([v, l], i) => (
        <div key={l} style={{flex: 1, padding: '12px 0', textAlign: 'center', borderLeft: i ? `1px solid ${A.strokeSoft}` : undefined}}>
          <div style={t(18, 800, i === 0 ? A.gold : A.text)}>{v}</div>
          <div style={t(11, 600, A.muted)}>{l}</div>
        </div>
      ))}
    </div>
    <div style={{display: 'flex', justifyContent: 'space-between', marginTop: 18, alignItems: 'baseline'}}>
      <div style={t(15, 800)}>Портфолио</div>
      <div style={t(12, 600, A.gold)}>Барлығы</div>
    </div>
    <div style={{display: 'flex', gap: 8, marginTop: 10}}>
      {[0, 1, 2, 3].map((k) => (
        <PortfolioThumb key={k} w={81} h={96} seed={h.seed * 7 + k} video={k % 2 === 0} />
      ))}
    </div>
    <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 18}}>
      <div>
        <div style={t(11.5, 600, A.muted)}>Бағасы</div>
        <div style={t(20, 800, A.goldLight)}>{h.price} ₸-ден</div>
      </div>
      <Button
        label={
          chosenP > 0.5 ? (
            <>
              <Check size={18} strokeWidth={3} /> Таңдалды
            </>
          ) : (
            'Таңдау'
          )
        }
        done={chosenP > 0.5}
        style={{width: 170, transform: `scale(${1 - 0.06 * Math.sin(Math.min(1, chosenP * 2) * Math.PI)})`}}
      />
    </div>
  </div>
);

// ---------------------------------------------------------------- Host workspace: orders / applications / team
const TEAM = [
  {role: 'Баяншы', name: 'Бауыржан Т.', kind: 'bayan' as const, seed: 21, icon: <BayanIcon size={16} />},
  {role: 'Домбырашы', name: 'Асқар Н.', kind: 'dombra' as const, seed: 22, icon: <DombraIcon size={16} />},
  {role: 'Әнші', name: 'Мадина С.', kind: 'singer' as const, seed: 23, icon: <MicVocal size={15} color={A.gold} />},
  {role: 'DJ', name: 'DJ Арман', kind: 'dj' as const, seed: 24, icon: <Disc3 size={15} color={A.gold} />},
];

export const TeamScreen: React.FC<{f: number; tab: number; tabP: number; accepted: number[]}> = ({f, tab, tabP, accepted}) => {
  // tab indicator slides from tab 0 to `tab`
  const segs = ['Тапсырыстар', 'Өтінімдер', 'Команда'];
  const segW = (390 - 32 - 8) / 3;
  const ind = interpolate(tabP, [0, 1], [0, tab], clamp);
  return (
    <Screen>
      <StatusBar />
      <AppTopBar title="Асаба кабинеті" />
      <div style={{position: 'absolute', top: 112, left: 16, right: 16, height: 44, borderRadius: 14, background: A.surface, border: `1px solid ${A.strokeSoft}`, padding: 4, display: 'flex', ...appear(f, 0)}}>
        <div style={{position: 'absolute', top: 4, left: 4 + ind * segW, width: segW, height: 36, borderRadius: 11, background: `linear-gradient(135deg, ${C.goldLight}, ${C.gold})`}} />
        {segs.map((s, i) => {
          const active = Math.abs(ind - i) < 0.5;
          return (
            <div key={s} style={{flex: 1, position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5, ...t(13, 700, active ? C.navy900 : A.muted)}}>
              {s}
              {i === 1 && <div style={{minWidth: 18, height: 18, borderRadius: 9, background: active ? C.navy900 : A.gold, color: active ? A.gold : C.navy900, fontSize: 11, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>3</div>}
            </div>
          );
        })}
      </div>
      {/* Order card: always on top (the event the team is built for) */}
      <div style={{position: 'absolute', top: 172, left: 16, right: 16, borderRadius: 20, padding: 16, background: `linear-gradient(150deg, ${A.card2}, ${A.card})`, border: `1px solid ${A.stroke}`, ...appear(f, 4)}}>
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
          <div style={t(11.5, 700, A.gold, {letterSpacing: '0.08em'})}>ТАПСЫРЫС #1024</div>
          <Badge label="ЖАҢА" tone="green" />
        </div>
        <div style={t(19, 800, A.text, {marginTop: 6})}>Үйлену тойы</div>
        <div style={{display: 'flex', gap: 14, marginTop: 8, flexWrap: 'wrap'}}>
          <div style={{display: 'flex', gap: 5, alignItems: 'center', ...t(12.5, 600, A.muted)}}>
            <Calendar size={14} color={A.gold} /> 20 маусым
          </div>
          <div style={{display: 'flex', gap: 5, alignItems: 'center', ...t(12.5, 600, A.muted)}}>
            <MapPin size={14} color={A.gold} /> Сарыағаш
          </div>
          <div style={{display: 'flex', gap: 5, alignItems: 'center', ...t(12.5, 600, A.muted)}}>
            <Users size={14} color={A.gold} /> 250 қонақ
          </div>
        </div>
      </div>
      <div style={{position: 'absolute', top: 318, left: 16, right: 16, ...appear(f, 8)}}>
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline'}}>
          <div style={t(17, 800)}>Менің командам</div>
          <div style={t(12.5, 700, A.gold)}>
            {accepted.length}/{TEAM.length} қабылдады
          </div>
        </div>
        <div style={{display: 'flex', flexDirection: 'column', gap: 10, marginTop: 12}}>
          {TEAM.map((m, i) => {
            const acc = accepted.includes(i);
            return (
              <div
                key={m.role}
                style={{
                  ...appear(f, 10 + i * 3),
                  height: 70,
                  borderRadius: 18,
                  background: acc ? 'linear-gradient(90deg, rgba(95,208,142,0.10), rgba(22,34,74,1) 70%)' : A.card,
                  border: `1px solid ${acc ? 'rgba(95,208,142,0.45)' : A.strokeSoft}`,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  padding: '0 12px',
                }}
              >
                <Portrait kind={m.kind} size={46} seed={m.seed} />
                <div style={{flex: 1}}>
                  <div style={{display: 'flex', alignItems: 'center', gap: 6}}>
                    {m.icon}
                    <div style={t(12, 700, A.gold)}>{m.role}</div>
                  </div>
                  <div style={t(15, 700, A.text, {marginTop: 2})}>{m.name}</div>
                </div>
                {acc ? (
                  <div style={{display: 'flex', alignItems: 'center', gap: 5, padding: '7px 10px', borderRadius: 10, background: 'rgba(95,208,142,0.16)', ...t(12, 800, A.green)}}>
                    <Check size={14} strokeWidth={3} /> Қабылдады
                  </div>
                ) : (
                  <div style={{padding: '7px 10px', borderRadius: 10, background: 'rgba(255,255,255,0.06)', ...t(12, 700, A.muted)}}>Шақырылды</div>
                )}
              </div>
            );
          })}
        </div>
        <Button label="+ Маман шақыру" style={{marginTop: 14, ...appear(f, 24)}} />
      </div>
      <TabBar active={2} />
    </Screen>
  );
};

// ---------------------------------------------------------------- TOP section
export const TopScreen: React.FC<{f: number; promoteP: number}> = ({f, promoteP}) => {
  // Promoted profile (Нұрлан, index 2) moves from 3rd to 1st position.
  const order = [0, 1, 2];
  const rowH = 96;
  const yFor = (i: number) => {
    if (i === 2) return interpolate(promoteP, [0, 1], [2 * rowH, 0], clamp);
    return interpolate(promoteP, [0, 1], [i * rowH, (i + 1) * rowH], clamp);
  };
  const h3 = HOSTS[2];
  return (
    <Screen>
      <StatusBar />
      <AppTopBar />
      <div style={{position: 'absolute', top: 116, left: 16, right: 16, ...appear(f, 0)}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 8}}>
          <Crown size={20} color={A.gold} />
          <div style={t(22, 800)}>TOP мамандар</div>
        </div>
        <div style={t(12.5, 500, A.muted, {marginTop: 4})}>Жарнамадағы профильдер жоғарыда көрсетіледі</div>
      </div>
      <div style={{position: 'absolute', top: 190, left: 16, right: 16, height: rowH * 3}}>
        {order.map((i) => {
          const h = HOSTS[i];
          const promoted = i === 2;
          const glow = promoted ? promoteP : 0;
          return (
            <div
              key={h.name}
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                top: yFor(i),
                height: rowH - 12,
                borderRadius: 20,
                background: promoted ? `linear-gradient(120deg, rgba(214,178,94,${0.08 + 0.2 * glow}), ${A.card} 65%)` : A.card,
                border: `1.5px solid ${promoted ? `rgba(214,178,94,${0.3 + 0.7 * glow})` : A.strokeSoft}`,
                boxShadow: promoted ? `0 12px 34px rgba(214,178,94,${0.3 * glow})` : undefined,
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                padding: '0 14px',
                zIndex: promoted ? 2 : 1,
                transform: promoted ? `scale(${1 + 0.03 * Math.sin(promoteP * Math.PI)})` : undefined,
              }}
            >
              <Portrait kind={h.kind} size={58} seed={h.seed} radius={14} ring={promoted && glow > 0.5} />
              <div style={{flex: 1}}>
                <div style={{display: 'flex', alignItems: 'center', gap: 6}}>
                  <div style={t(15.5, 800)}>{h.name}</div>
                </div>
                <div style={{display: 'flex', alignItems: 'center', gap: 6, marginTop: 4}}>
                  <Stars value={h.rating} size={11} />
                  <div style={t(11.5, 500, A.muted)}>· Асаба</div>
                </div>
              </div>
              {promoted ? (
                <div style={{opacity: 0.4 + 0.6 * glow, display: 'flex', alignItems: 'center', gap: 4, padding: '6px 9px', borderRadius: 9, background: `linear-gradient(135deg, ${C.goldLight}, ${C.gold})`, ...t(11, 900, C.navy900, {letterSpacing: '0.06em'})}}>
                  <Crown size={12} color={C.navy900} strokeWidth={2.5} /> VIP
                </div>
              ) : (
                <Badge label="TOP" tone="muted" />
              )}
            </div>
          );
        })}
      </div>
      {/* promo status card for the professional (their own view) */}
      <div style={{position: 'absolute', top: 500, left: 16, right: 16, borderRadius: 20, padding: 16, background: `linear-gradient(150deg, ${A.card2}, ${A.card})`, border: `1px solid ${A.stroke}`, ...appear(f, 18)}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 10}}>
          <Portrait kind={h3.kind} size={40} seed={h3.seed} />
          <div style={{flex: 1}}>
            <div style={t(12, 600, A.muted)}>Менің жарнамам</div>
            <div style={t(16, 800)}>VIP пакет · 7 күн</div>
          </div>
          <Sparkles size={20} color={A.gold} />
        </div>
        <div style={{marginTop: 14, height: 8, borderRadius: 4, background: 'rgba(255,255,255,0.07)', overflow: 'hidden'}}>
          <div style={{width: `${100 * prog(f, 20, 60)}%`, height: '100%', background: `linear-gradient(90deg, ${C.goldDeep}, ${C.goldLight})`}} />
        </div>
        <div style={{display: 'flex', justifyContent: 'space-between', marginTop: 10}}>
          <div style={{display: 'flex', gap: 5, alignItems: 'center', ...t(12, 600, A.muted)}}>
            <TrendingUp size={14} color={A.gold} /> Профиль TOP бөлімінде
          </div>
          <div style={t(12, 800, A.goldLight)}>1000 ₸</div>
        </div>
      </div>
      <TabBar active={0} />
    </Screen>
  );
};

export {easeOut};
