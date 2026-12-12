import React from 'react';
import {Calendar, Check, ChevronLeft, ChevronRight, Disc3, MapPin, MicVocal, Send, Users, Wallet, Volume2, Sparkles} from 'lucide-react';
import {C, FONT} from '../theme';
import {easeOut, prog} from '../lib/anim';
import {A, AppTopBar, Badge, BayanIcon, Button, Chip, DombraIcon, Portrait, Screen, Stars, StatusBar, TabBar, t} from '../app/ui';
import {HOSTS} from '../app/screens';

const appear = (f: number, d: number, dur = 12) => {
  const p = prog(f, d, d + dur, easeOut);
  return {opacity: p, transform: `translateY(${(1 - p) * 24}px)`};
};

// ------------------------------------------------------------ Host's personal calendar (generic, unbranded "before")
export const EmptyCalendarScreen: React.FC<{f: number}> = ({f}) => {
  const month = f < 36 ? 'Маусым' : f < 60 ? 'Шілде' : 'Тамыз';
  const booked = f < 36 ? [14] : f < 60 ? [] : [3];
  const slide = (f % 24) < 6 && f > 30 ? (1 - (f % 24) / 6) * 30 : 0;
  return (
    <div style={{position: 'absolute', inset: 0, background: '#121318', fontFamily: FONT.sans}}>
      <div style={{position: 'absolute', top: 66, left: 20, right: 20}}>
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
          <div style={{fontSize: 30, fontWeight: 800, color: '#ECECEC'}}>{month}</div>
          <div style={{display: 'flex', gap: 14}}>
            <ChevronLeft size={22} color="#888" />
            <ChevronRight size={22} color="#888" />
          </div>
        </div>
        <div style={{display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', marginTop: 18, rowGap: 10, transform: `translateX(${slide}px)`}}>
          {['Дс', 'Сс', 'Ср', 'Бс', 'Жм', 'Сб', 'Жк'].map((d) => (
            <div key={d} style={{textAlign: 'center', fontSize: 12, color: '#777', fontWeight: 700}}>
              {d}
            </div>
          ))}
          {Array.from({length: 35}).map((_, i) => {
            const day = i - 1;
            const has = booked.includes(day);
            return (
              <div key={i} style={{height: 40, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 16, color: day < 1 || day > 31 ? '#333' : '#cfcfd4', fontWeight: 600}}>
                {day >= 1 && day <= 31 ? day : ''}
                <div style={{width: 5, height: 5, borderRadius: 3, marginTop: 3, background: has ? '#7aa2ff' : 'transparent'}} />
              </div>
            );
          })}
        </div>
        <div style={{marginTop: 20, padding: 16, borderRadius: 14, background: '#1d1e25'}}>
          <div style={{fontSize: 14, color: '#8d8f99', fontWeight: 600}}>Осы айдағы тойлар</div>
          <div style={{fontSize: 34, color: '#e7e7ea', fontWeight: 800, marginTop: 4}}>{booked.length}</div>
          <div style={{fontSize: 13, color: '#e0675a', fontWeight: 600, marginTop: 2}}>Жаңа хабарлама жоқ</div>
        </div>
      </div>
    </div>
  );
};

// ------------------------------------------------------------ Order listings for professionals
const ORDERS = [
  {type: 'Үйлену тойы', date: '20 маусым', place: 'Сарыағаш', guests: 250, need: ['Асаба', 'Әнші'], budget: '150–200 мың ₸', fresh: true},
  {type: 'Қыз ұзату', date: '5 шілде', place: 'Дарбаза', guests: 120, need: ['Асаба', 'Баянист'], budget: '100–130 мың ₸', fresh: true},
  {type: 'Сүндет той', date: '12 шілде', place: 'Сарыағаш', guests: 80, need: ['Асаба', 'DJ'], budget: '80–100 мың ₸', fresh: false},
  {type: 'Тұсаукесер', date: '18 шілде', place: 'Жылға', guests: 60, need: ['Асаба'], budget: 'Келісім бойынша', fresh: false},
];

export const OrdersScreen: React.FC<{f: number; sentP: number}> = ({f, sentP}) => (
  <Screen>
    <StatusBar />
    <AppTopBar title="Тапсырыстар" />
    <div style={{position: 'absolute', top: 112, left: 16, display: 'flex', gap: 8, ...appear(f, 2)}}>
      <Chip label="Барлығы" active />
      <Chip label="Асаба керек" />
      <Chip label="Музыкант" />
      <Chip label="Сарыағаш" />
    </div>
    <div style={{position: 'absolute', top: 162, left: 16, right: 16, display: 'flex', flexDirection: 'column', gap: 12}}>
      {ORDERS.map((o, i) => (
        <div key={o.type} style={{...appear(f, 6 + i * 5, 14), borderRadius: 20, padding: 14, background: i === 0 ? `linear-gradient(150deg, ${A.card2}, ${A.card})` : A.card, border: `1px solid ${i === 0 ? A.stroke : A.strokeSoft}`}}>
          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
            <div style={t(17, 800)}>{o.type}</div>
            {o.fresh ? <Badge label="ЖАҢА" tone="green" /> : <div style={t(11, 600, A.muted)}>2 күн бұрын</div>}
          </div>
          <div style={{display: 'flex', gap: 12, marginTop: 7, flexWrap: 'wrap'}}>
            <div style={{display: 'flex', gap: 4, alignItems: 'center', ...t(12, 600, A.muted)}}>
              <Calendar size={13} color={A.gold} /> {o.date}
            </div>
            <div style={{display: 'flex', gap: 4, alignItems: 'center', ...t(12, 600, A.muted)}}>
              <MapPin size={13} color={A.gold} /> {o.place}
            </div>
            <div style={{display: 'flex', gap: 4, alignItems: 'center', ...t(12, 600, A.muted)}}>
              <Users size={13} color={A.gold} /> {o.guests} қонақ
            </div>
          </div>
          <div style={{display: 'flex', gap: 6, marginTop: 9, alignItems: 'center'}}>
            <div style={t(11.5, 600, A.muted)}>Керек:</div>
            {o.need.map((n) => (
              <Chip key={n} label={n} small />
            ))}
            <div style={{marginLeft: 'auto', display: 'flex', gap: 4, alignItems: 'center', ...t(12, 700, A.goldLight)}}>
              <Wallet size={13} color={A.gold} /> {o.budget}
            </div>
          </div>
          {i === 0 && (
            <Button
              label={
                sentP > 0.5 ? (
                  <>
                    <Check size={18} strokeWidth={3} /> Өтінім жіберілді
                  </>
                ) : (
                  <>
                    <Send size={16} strokeWidth={2.5} /> Өтінім беру
                  </>
                )
              }
              done={sentP > 0.5}
              style={{marginTop: 12, height: 46, transform: `scale(${1 - 0.05 * Math.sin(Math.min(1, sentP * 2) * Math.PI)})`}}
            />
          )}
        </div>
      ))}
    </div>
    <TabBar active={2} />
  </Screen>
);

// ------------------------------------------------------------ Professionals' profiles
type K = 'bayan' | 'dombra' | 'singer' | 'dj';
const SECTIONS: {title: string; icon: React.ReactNode; people: {n: string; k: K; s: number; r: number; p: string}[]}[] = [
  {title: 'Баянистер', icon: <BayanIcon size={18} />, people: [{n: 'Бауыржан Т.', k: 'bayan', s: 21, r: 4.9, p: '40 000'}, {n: 'Ғалымжан С.', k: 'bayan', s: 31, r: 4.8, p: '35 000'}]},
  {title: 'Домбырашылар', icon: <DombraIcon size={18} />, people: [{n: 'Асқар Н.', k: 'dombra', s: 22, r: 5.0, p: '30 000'}, {n: 'Нұржан Қ.', k: 'dombra', s: 32, r: 4.8, p: '25 000'}]},
  {title: 'Әншілер', icon: <MicVocal size={17} color={A.gold} />, people: [{n: 'Мадина С.', k: 'singer', s: 23, r: 4.9, p: '60 000'}, {n: 'Әсем Б.', k: 'singer', s: 33, r: 4.7, p: '50 000'}]},
];
const TABS = ['Барлығы', 'Баянистер', 'Домбырашылар', 'Әншілер', 'Бишілер', 'Дыбыс операторы', 'DJ'];

export const ProfilesScreen: React.FC<{f: number; tab?: number; scroll?: number}> = ({f, tab = 0, scroll = 0}) => (
  <Screen>
    <StatusBar />
    <AppTopBar title="Мамандар" />
    <div style={{position: 'absolute', top: 112, left: 16, ...appear(f, 2)}}>
      <div style={{display: 'flex', gap: 8, transform: `translateX(${-scroll}px)`}}>
        {TABS.map((x, i) => (
          <Chip key={x} label={x} active={i === tab} />
        ))}
      </div>
    </div>
    <div style={{position: 'absolute', top: 166, left: 16, right: 16, display: 'flex', flexDirection: 'column', gap: 14}}>
      {SECTIONS.map((sec, si) => (
        <div key={sec.title} style={appear(f, 6 + si * 6, 14)}>
          <div style={{display: 'flex', alignItems: 'center', gap: 7, marginBottom: 8}}>
            {sec.icon}
            <div style={t(16, 800)}>{sec.title}</div>
          </div>
          <div style={{display: 'flex', gap: 10}}>
            {sec.people.map((p) => (
              <div key={p.n} style={{flex: 1, borderRadius: 18, padding: 10, background: A.card, border: `1px solid ${A.stroke}`, display: 'flex', gap: 10, alignItems: 'center'}}>
                <Portrait kind={p.k} size={54} seed={p.s} radius={14} />
                <div style={{minWidth: 0}}>
                  <div style={t(13.5, 800, A.text, {whiteSpace: 'nowrap'})}>{p.n}</div>
                  <div style={{marginTop: 3}}>
                    <Stars value={p.r} size={11} />
                  </div>
                  <div style={t(11.5, 700, A.goldLight, {marginTop: 3})}>{p.p} ₸-ден</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
      <div style={{...appear(f, 26), display: 'flex', gap: 10}}>
        {[
          {l: 'Бишілер', i: <Sparkles size={18} color={A.gold} />},
          {l: 'Дыбыс операторы', i: <Volume2 size={18} color={A.gold} />},
          {l: 'DJ', i: <Disc3 size={18} color={A.gold} />},
        ].map((x) => (
          <div key={x.l} style={{flex: 1, height: 52, borderRadius: 14, background: A.surface, border: `1px solid ${A.strokeSoft}`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, ...t(12, 700)}}>
            {x.i} {x.l}
          </div>
        ))}
      </div>
    </div>
    <TabBar active={1} />
  </Screen>
);

// ------------------------------------------------------------ Musician receives a team invitation
export const InviteScreen: React.FC<{f: number; acceptP: number}> = ({f, acceptP}) => {
  const host = HOSTS[0];
  const pop = prog(f, 4, 18, easeOut);
  const done = acceptP > 0.5;
  return (
    <Screen>
      <StatusBar />
      <AppTopBar />
      <div style={{position: 'absolute', top: 116, left: 20, right: 20, opacity: 0.35}}>
        <div style={t(14, 500, A.muted)}>Сәлеметсіз бе, Бауыржан!</div>
        <div style={t(22, 800)}>Менің профилім</div>
        <div style={{marginTop: 14, height: 90, borderRadius: 18, background: A.card}} />
        <div style={{marginTop: 12, height: 160, borderRadius: 18, background: A.card}} />
      </div>
      <div style={{position: 'absolute', inset: 0, background: `rgba(3,6,18,${0.6 * pop})`}} />
      <div
        style={{
          position: 'absolute',
          left: 18,
          right: 18,
          top: 190,
          borderRadius: 28,
          padding: 22,
          background: `linear-gradient(170deg, ${A.card2}, ${A.bg})`,
          border: `1.5px solid ${done ? A.green : A.stroke}`,
          boxShadow: '0 30px 60px rgba(0,0,0,0.5)',
          opacity: pop,
          transform: `translateY(${(1 - pop) * 60}px) scale(${0.94 + 0.06 * pop})`,
        }}
      >
        <div style={{display: 'flex', alignItems: 'center', gap: 8}}>
          <Users size={18} color={A.gold} />
          <div style={t(12.5, 800, A.gold, {letterSpacing: '0.08em'})}>КОМАНДАҒА ШАҚЫРУ</div>
        </div>
        <div style={{display: 'flex', alignItems: 'center', gap: 14, marginTop: 16}}>
          <Portrait kind={host.kind} size={68} seed={host.seed} ring />
          <div>
            <div style={t(18, 800)}>{host.name}</div>
            <div style={{display: 'flex', gap: 6, alignItems: 'center', marginTop: 3}}>
              <div style={t(12.5, 600, A.muted)}>Асаба</div>
              <Stars value={host.rating} size={11} />
            </div>
          </div>
        </div>
        <div style={t(15.5, 600, A.text, {marginTop: 16, lineHeight: 1.4})}>Сізді өз командасына баянист ретінде шақырады</div>
        <div style={{marginTop: 14, borderRadius: 16, background: A.surface, padding: 14, display: 'flex', flexDirection: 'column', gap: 8}}>
          {[
            [<Calendar key="c" size={15} color={A.gold} />, 'Үйлену тойы · 20 маусым'],
            [<MapPin key="m" size={15} color={A.gold} />, 'Сарыағаш'],
            [<Wallet key="w" size={15} color={A.gold} />, 'Қаламақы: 40 000 ₸'],
          ].map(([ic, tx], i) => (
            <div key={i} style={{display: 'flex', gap: 8, alignItems: 'center', ...t(13.5, 600)}}>
              {ic}
              {tx}
            </div>
          ))}
        </div>
        {done ? (
          <Button label={<><Check size={18} strokeWidth={3} /> Командаға қосылдыңыз</>} done style={{marginTop: 18}} />
        ) : (
          <div style={{display: 'flex', gap: 10, marginTop: 18}}>
            <div style={{flex: 1, height: 52, borderRadius: 16, border: `1.5px solid ${A.strokeSoft}`, display: 'flex', alignItems: 'center', justifyContent: 'center', ...t(15, 700, A.muted)}}>Бас тарту</div>
            <Button label="Қабылдау" style={{flex: 1.3, transform: `scale(${1 - 0.06 * Math.sin(Math.min(1, acceptP * 4) * Math.PI)})`}} />
          </div>
        )}
      </div>
      <TabBar active={3} />
    </Screen>
  );
};

export {C};
