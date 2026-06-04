import { useState, useEffect, useCallback } from 'react';
// ─── INITIAL DATA ────────────────────────────────────────────────────────────
const SCHEDULE = [
  {
    id: 'tue-20',
    day: 'Mardi',
    time: '20:00 – 22:00',
    label: 'Combattants',
    color: '#e63946',
  },
  {
    id: 'wed-20',
    day: 'Mercredi',
    time: '20:00 – 22:00',
    label: 'Adultes',
    color: '#f4a261',
  },
  {
    id: 'wed-18',
    day: 'Mercredi',
    time: '18:30 – 19:30',
    label: 'Enfants',
    color: '#2a9d8f',
  },
  {
    id: 'fri-20',
    day: 'Vendredi',
    time: '20:00 – 22:00',
    label: 'Adultes',
    color: '#f4a261',
  },
  {
    id: 'sat-10',
    day: 'Samedi',
    time: '10:30 – 12:30',
    label: 'Circuit Boxing',
    color: '#e76f51',
  },
  {
    id: 'sat-16',
    day: 'Samedi',
    time: '16:00 – 17:30',
    label: 'Enfants',
    color: '#2a9d8f',
  },
];
const INITIAL_USERS = [
  {
    id: 'admin',
    name: 'Admin',
    email: 'admin@club.fr',
    password: 'admin123',
    role: 'admin',
  },
  {
    id: 'coach1',
    name: 'Marc Dubois',
    email: 'marc@club.fr',
    password: 'coach123',
    role: 'coach',
  },
  {
    id: 'coach2',
    name: 'Leïla Karim',
    email: 'leila@club.fr',
    password: 'coach123',
    role: 'coach',
  },
  {
    id: 'user1',
    name: 'Thomas Martin',
    email: 'thomas@club.fr',
    password: 'user123',
    role: 'adherent',
  },
  {
    id: 'user2',
    name: 'Sophie Leclerc',
    email: 'sophie@club.fr',
    password: 'user123',
    role: 'adherent',
  },
];
const INITIAL_CLUB_INFO = {
  name: 'usf Kick-boxing',
  address: 'salle allende fontenay sous bois ',
  phone: '01 23 45 67 89',
  email: 'contact@usfkickboxing.fr',
  description:
    'Association sportive de kick-boxing fondée en 2010. Nous accueillons tous les niveaux, des débutants aux compétiteurs. Nos coachs diplômés vous accompagnent dans votre progression dans une ambiance conviviale et familiale.',
  hours: 'Mardi, Mercredi, Vendredi soir — Samedi matin et après-midi',
  facebook: 'facebook.com/fightclubparisest',
  instagram: '@usfkickboxing',
};
// ─── UTILS ───────────────────────────────────────────────────────────────────
function getWeekDates(weekOffset = 0) {
  const now = new Date();
  const monday = new Date(now);
  monday.setDate(now.getDate() - ((now.getDay() + 6) % 7) + weekOffset * 7);
  const map = { Mardi: 1, Mercredi: 2, Vendredi: 4, Samedi: 5 };
  const result = {};
  for (const [dayName, offset] of Object.entries(map)) {
    const d = new Date(monday);
    d.setDate(monday.getDate() + offset);
    result[dayName] = d.toISOString().split('T')[0];
  }
  return result;
}
function sessionKey(slotId, date) {
  return `${slotId}__${date}`;
}
function uid() {
  return Math.random().toString(36).slice(2, 9);
}
// ─── STORAGE ─────────────────────────────────────────────────────────────────
// Using in-memory state (React useState) as localStorage is not supported in artifacts
// ─── MAIN APP ────────────────────────────────────────────────────────────────
export default function App() {
  const [users, setUsers] = useState(INITIAL_USERS);
  const [sessions, setSessions] = useState({}); // { sessionKey: { coaches: [id], adherents: [id] } }
  const [clubInfo, setClubInfo] = useState(INITIAL_CLUB_INFO);
  const [currentUser, setCurrentUser] = useState(null);
  const [page, setPage] = useState('login');
  const [weekOffset, setWeekOffset] = useState(0);
  const login = (email, password) => {
    const found = users.find(
      (u) => u.email === email && u.password === password
    );
    if (!found) return false;
    setCurrentUser(found);
    setPage('agenda');
    return true;
  };
  const logout = () => {
    setCurrentUser(null);
    setPage('login');
    setWeekOffset(0);
  };
  const getSession = (slotId, date) => {
    const key = sessionKey(slotId, date);
    return sessions[key] || { coaches: [], adherents: [] };
  };
  const togglePresence = (slotId, date, userId, role) => {
    const key = sessionKey(slotId, date);
    setSessions((prev) => {
      const sess = prev[key] || { coaches: [], adherents: [] };
      const field = role === 'coach' ? 'coaches' : 'adherents';
      const arr = sess[field];
      const updated = arr.includes(userId)
        ? arr.filter((id) => id !== userId)
        : [...arr, userId];
      return { ...prev, [key]: { ...sess, [field]: updated } };
    });
  };
  const addUser = (data) => {
    setUsers((prev) => [...prev, { ...data, id: uid() }]);
  };
  const deleteUser = (id) => {
    setUsers((prev) => prev.filter((u) => u.id !== id));
  };
  const updateClubInfo = (info) => setClubInfo(info);
  const weekDates = getWeekDates(weekOffset);
  if (!currentUser) return <LoginPage onLogin={login} />;
  return (
    <Shell user={currentUser} page={page} setPage={setPage} onLogout={logout}>
      {page === 'agenda' && (
        <AgendaPage
          weekDates={weekDates}
          weekOffset={weekOffset}
          setWeekOffset={setWeekOffset}
          currentUser={currentUser}
          users={users}
          getSession={getSession}
          togglePresence={togglePresence}
        />
      )}
      {page === 'admin' && currentUser.role === 'admin' && (
        <AdminPage
          users={users}
          addUser={addUser}
          deleteUser={deleteUser}
          clubInfo={clubInfo}
          updateClubInfo={updateClubInfo}
        />
      )}
      {page === 'info' && <InfoPage clubInfo={clubInfo} />}
    </Shell>
  );
}
// ─── SHELL ───────────────────────────────────────────────────────────────────
function Shell({ user, page, setPage, onLogout, children }) {
  const navItems = [
    { id: 'agenda', label: 'Agenda', icon: '📅' },
    { id: 'info', label: 'Infos Club', icon: '🥊' },
    ...(user.role === 'admin'
      ? [{ id: 'admin', label: 'Admin', icon: '⚙️' }]
      : []),
  ];
  const roleColors = {
    admin: '#e63946',
    coach: '#f4a261',
    adherent: '#2a9d8f',
  };
  const roleLabels = {
    admin: 'Administrateur',
    coach: 'Coach',
    adherent: 'Adhérent',
  };
  return (
    <div
      style={{
        minHeight: '100vh',
        background: '#0a0a0f',
        color: '#f0ede8',
        fontFamily: "'Barlow', sans-serif",
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <style>{`
@import url('https://fonts.googleapis.com/css2?family=Barlow:wght@300;400;600;700;900&family=Barlow+Condensed:wght@700;900&display=swap');
* { box-sizing: border-box; margin: 0; padding: 0; }
::-webkit-scrollbar { width: 6px; } ::-webkit-scrollbar-track { background: #111; } ::-webkit-scrollbar-thumb { background: #333; border-radius: 3px; }
button { cursor: pointer; border: none; font-family: inherit; }
input, textarea, select { font-family: inherit; }
.pulse { animation: pulse 2s infinite; }
@keyframes pulse { 0%,100%{opacity:1} 50%{opacity:.5} }
.slide-in { animation: slideIn .3s ease; }
@keyframes slideIn { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:none} }
.hover-card:hover { transform: translateY(-2px); box-shadow: 0 8px 32px rgba(230,57,70,.15); }
.hover-card { transition: transform .2s, box-shadow .2s; }
`}</style>
      {/* Top bar */}
      <header
        style={{
          background: '#0f0f18',
          borderBottom: '1px solid #1e1e2e',
          padding: '0 24px',
          display: 'flex',
          alignItems: 'center',
          gap: 16,
          height: 60,
          position: 'sticky',
          top: 0,
          zIndex: 100,
        }}
      >
        <div
          style={{ display: 'flex', alignItems: 'center', gap: 10, flex: 1 }}
        >
          <span style={{ fontSize: 22 }}>🥊</span>
          <span
            style={{
              fontFamily: "'Barlow Condensed', sans-serif",
              fontWeight: 900,
              fontSize: 20,
              letterSpacing: 1,
              color: '#e63946',
            }}
          >
            FIGHT CLUB
          </span>
          <span
            style={{
              fontFamily: "'Barlow Condensed', sans-serif",
              fontWeight: 300,
              fontSize: 16,
              color: '#666',
              letterSpacing: 2,
            }}
          >
            PARIS EST
          </span>
        </div>
        <nav style={{ display: 'flex', gap: 4 }}>
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setPage(item.id)}
              style={{
                padding: '6px 16px',
                borderRadius: 6,
                fontSize: 13,
                fontWeight: 600,
                background: page === item.id ? '#e63946' : 'transparent',
                color: page === item.id ? '#fff' : '#999',
                transition: 'all .2s',
              }}
            >
              {item.icon} {item.label}
            </button>
          ))}
        </nav>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            marginLeft: 16,
          }}
        >
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 13, fontWeight: 600 }}>{user.name}</div>
            <div style={{ fontSize: 11, color: roleColors[user.role] }}>
              {roleLabels[user.role]}
            </div>
          </div>
          <button
            onClick={onLogout}
            style={{
              background: '#1e1e2e',
              color: '#999',
              padding: '6px 12px',
              borderRadius: 6,
              fontSize: 12,
              fontWeight: 600,
            }}
          >
            Déconnexion
          </button>
        </div>
      </header>
      <main
        style={{
          flex: 1,
          padding: '24px',
          maxWidth: 1200,
          width: '100%',
          margin: '0 auto',
        }}
      >
        {children}
      </main>
    </div>
  );
}
// ─── LOGIN ───────────────────────────────────────────────────────────────────
function LoginPage({ onLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const handle = async () => {
    setLoading(true);
    setError('');
    await new Promise((r) => setTimeout(r, 400));
    const ok = onLogin(email, password);
    if (!ok) setError('Identifiants incorrects');
    setLoading(false);
  };
  return (
    <div
      style={{
        minHeight: '100vh',
        background: '#0a0a0f',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: "'Barlow', sans-serif",
      }}
    >
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Barlow:wght@300;400;600;700;900&family=Barlow+Condensed:wght@700;900&display=swap'); * { box-sizing: border-box; margin:0; padding:0;} input,button{font-family:inherit}`}</style>
      <div style={{ position: 'relative', width: 400 }}>
        {/* Background glow */}
        <div
          style={{
            position: 'absolute',
            inset: -60,
            background:
              'radial-gradient(circle at center, rgba(230,57,70,.15) 0%, transparent 70%)',
            pointerEvents: 'none',
          }}
        />
        <div
          style={{
            background: '#0f0f18',
            border: '1px solid #1e1e2e',
            borderRadius: 16,
            padding: 40,
            position: 'relative',
          }}
        >
          <div style={{ textAlign: 'center', marginBottom: 36 }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>🥊</div>
            <div
              style={{
                fontFamily: "'Barlow Condensed', sans-serif",
                fontWeight: 900,
                fontSize: 28,
                color: '#e63946',
                letterSpacing: 2,
              }}
            >
              FIGHT CLUB
            </div>
            <div
              style={{
                fontFamily: "'Barlow Condensed', sans-serif",
                fontWeight: 300,
                fontSize: 16,
                color: '#555',
                letterSpacing: 4,
              }}
            >
              PARIS EST
            </div>
          </div>
          <div style={{ marginBottom: 16 }}>
            <label
              style={{
                display: 'block',
                fontSize: 11,
                fontWeight: 700,
                color: '#555',
                letterSpacing: 1,
                marginBottom: 6,
                textTransform: 'uppercase',
              }}
            >
              Email
            </label>
            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={{
                width: '100%',
                background: '#16161f',
                border: '1px solid #2a2a3a',
                color: '#f0ede8',
                borderRadius: 8,
                padding: '10px 14px',
                fontSize: 14,
                outline: 'none',
              }}
              placeholder="votre@email.fr"
              onKeyDown={(e) => e.key === 'Enter' && handle()}
            />
          </div>
          <div style={{ marginBottom: 24 }}>
            <label
              style={{
                display: 'block',
                fontSize: 11,
                fontWeight: 700,
                color: '#555',
                letterSpacing: 1,
                marginBottom: 6,
                textTransform: 'uppercase',
              }}
            >
              Mot de passe
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={{
                width: '100%',
                background: '#16161f',
                border: '1px solid #2a2a3a',
                color: '#f0ede8',
                borderRadius: 8,
                padding: '10px 14px',
                fontSize: 14,
                outline: 'none',
              }}
              placeholder="••••••••"
              onKeyDown={(e) => e.key === 'Enter' && handle()}
            />
          </div>
          {error && (
            <div
              style={{
                background: 'rgba(230,57,70,.1)',
                border: '1px solid rgba(230,57,70,.3)',
                borderRadius: 6,
                padding: '8px 12px',
                fontSize: 13,
                color: '#e63946',
                marginBottom: 16,
                textAlign: 'center',
              }}
            >
              {error}
            </div>
          )}
          <button
            onClick={handle}
            disabled={loading}
            style={{
              width: '100%',
              background: '#e63946',
              color: '#fff',
              fontWeight: 700,
              fontSize: 14,
              letterSpacing: 1,
              textTransform: 'uppercase',
              padding: '12px',
              borderRadius: 8,
              transition: 'all .2s',
              opacity: loading ? 0.7 : 1,
            }}
          >
            {loading ? 'Connexion…' : 'Se connecter'}
          </button>
          <div
            style={{
              marginTop: 24,
              padding: 12,
              background: '#16161f',
              borderRadius: 8,
              fontSize: 11,
              color: '#555',
              lineHeight: 1.8,
            }}
          >
            <div style={{ marginBottom: 4, color: '#444', fontWeight: 700 }}>
              Comptes de démo :
            </div>
            <div>admin@club.fr / admin123 (Admin)</div>
            <div>marc@club.fr / coach123 (Coach)</div>
            <div>thomas@club.fr / user123 (Adhérent)</div>
          </div>
        </div>
      </div>
    </div>
  );
}
// ─── AGENDA ──────────────────────────────────────────────────────────────────
function AgendaPage({
  weekDates,
  weekOffset,
  setWeekOffset,
  currentUser,
  users,
  getSession,
  togglePresence,
}) {
  const [selectedSession, setSelectedSession] = useState(null);
  const coaches = users.filter((u) => u.role === 'coach');
  const formatDate = (iso) => {
    if (!iso) return '';
    const d = new Date(iso);
    return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' });
  };
  const weekLabel = () => {
    const dates = Object.values(weekDates).filter(Boolean);
    if (!dates.length) return '';
    const start = new Date(Math.min(...dates.map((d) => new Date(d))));
    const end = new Date(Math.max(...dates.map((d) => new Date(d))));
    return `${start.toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'long',
    })} – ${end.toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    })}`;
  };
  return (
    <div className="slide-in">
      {/* Week nav */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 28,
        }}
      >
        <div>
          <h1
            style={{
              fontFamily: "'Barlow Condensed', sans-serif",
              fontWeight: 900,
              fontSize: 32,
              color: '#f0ede8',
            }}
          >
            AGENDA <span style={{ color: '#e63946' }}>COURS</span>
          </h1>
          <p style={{ color: '#555', fontSize: 13, marginTop: 4 }}>
            {weekLabel()}
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <button
            onClick={() => setWeekOffset((w) => w - 1)}
            style={{
              background: '#1e1e2e',
              color: '#999',
              padding: '8px 16px',
              borderRadius: 8,
              fontWeight: 700,
            }}
          >
            ← Préc.
          </button>
          <button
            onClick={() => setWeekOffset(0)}
            style={{
              background: weekOffset === 0 ? '#e63946' : '#1e1e2e',
              color: '#fff',
              padding: '8px 16px',
              borderRadius: 8,
              fontWeight: 700,
              fontSize: 12,
            }}
          >
            Cette semaine
          </button>
          <button
            onClick={() => setWeekOffset((w) => w + 1)}
            style={{
              background: '#1e1e2e',
              color: '#999',
              padding: '8px 16px',
              borderRadius: 8,
              fontWeight: 700,
            }}
          >
            Suiv. →
          </button>
        </div>
      </div>
      {/* Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
          gap: 16,
        }}
      >
        {SCHEDULE.map((slot) => {
          const date = weekDates[slot.day];
          const sess = getSession(slot.id, date);
          const isCoachHere =
            currentUser.role === 'coach' &&
            sess.coaches.includes(currentUser.id);
          const isPresent =
            currentUser.role === 'adherent' &&
            sess.adherents.includes(currentUser.id);
          const sessionCoaches = coaches.filter((c) =>
            sess.coaches.includes(c.id)
          );
          return (
            <div
              key={slot.id}
              className="hover-card"
              style={{
                background: '#0f0f18',
                border: `1px solid ${
                  selectedSession === `${slot.id}__${date}`
                    ? slot.color
                    : '#1e1e2e'
                }`,
                borderRadius: 12,
                overflow: 'hidden',
                cursor: 'pointer',
              }}
              onClick={() =>
                setSelectedSession((k) =>
                  k === `${slot.id}__${date}` ? null : `${slot.id}__${date}`
                )
              }
            >
              <div
                style={{
                  background: slot.color,
                  padding: '10px 16px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <div>
                  <div
                    style={{
                      fontFamily: "'Barlow Condensed', sans-serif",
                      fontWeight: 900,
                      fontSize: 18,
                      letterSpacing: 1,
                    }}
                  >
                    {slot.label.toUpperCase()}
                  </div>
                  <div style={{ fontSize: 12, opacity: 0.85 }}>
                    {slot.day} · {slot.time}
                  </div>
                </div>
                <div style={{ textAlign: 'right', fontSize: 12 }}>
                  {date && (
                    <div style={{ opacity: 0.85 }}>{formatDate(date)}</div>
                  )}
                </div>
              </div>
              <div style={{ padding: '14px 16px' }}>
                {/* Coaches */}
                <div style={{ marginBottom: 12 }}>
                  <div
                    style={{
                      fontSize: 11,
                      color: '#555',
                      fontWeight: 700,
                      letterSpacing: 1,
                      textTransform: 'uppercase',
                      marginBottom: 6,
                    }}
                  >
                    Coachs
                  </div>
                  {sessionCoaches.length === 0 ? (
                    <div
                      style={{
                        fontSize: 13,
                        color: '#333',
                        fontStyle: 'italic',
                      }}
                    >
                      Aucun coach inscrit
                    </div>
                  ) : (
                    sessionCoaches.map((c) => (
                      <div
                        key={c.id}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 6,
                          background: 'rgba(244,162,97,.1)',
                          border: '1px solid rgba(244,162,97,.2)',
                          borderRadius: 20,
                          padding: '3px 10px',
                          fontSize: 12,
                          color: '#f4a261',
                          marginRight: 6,
                          marginBottom: 4,
                        }}
                      >
                        🥋 {c.name}
                      </div>
                    ))
                  )}
                </div>
                {/* Adherents count */}
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <div style={{ fontSize: 12, color: '#555' }}>
                    <span style={{ color: '#2a9d8f', fontWeight: 700 }}>
                      {sess.adherents.length}
                    </span>{' '}
                    adhérent(s) inscrit(s)
                  </div>
                  {/* CTA */}
                  {currentUser.role === 'coach' && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        togglePresence(slot.id, date, currentUser.id, 'coach');
                      }}
                      style={{
                        fontSize: 11,
                        fontWeight: 700,
                        padding: '5px 12px',
                        borderRadius: 6,
                        letterSpacing: 0.5,
                        background: isCoachHere
                          ? 'rgba(230,57,70,.1)'
                          : 'rgba(244,162,97,.1)',
                        border: `1px solid ${
                          isCoachHere
                            ? 'rgba(230,57,70,.3)'
                            : 'rgba(244,162,97,.3)'
                        }`,
                        color: isCoachHere ? '#e63946' : '#f4a261',
                      }}
                    >
                      {isCoachHere
                        ? '✓ Présent – Retirer'
                        : '+ Indiquer ma présence'}
                    </button>
                  )}
                  {currentUser.role === 'adherent' && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        togglePresence(
                          slot.id,
                          date,
                          currentUser.id,
                          'adherent'
                        );
                      }}
                      style={{
                        fontSize: 11,
                        fontWeight: 700,
                        padding: '5px 12px',
                        borderRadius: 6,
                        letterSpacing: 0.5,
                        background: isPresent
                          ? 'rgba(42,157,143,.15)'
                          : 'rgba(42,157,143,.05)',
                        border: `1px solid ${
                          isPresent
                            ? 'rgba(42,157,143,.4)'
                            : 'rgba(42,157,143,.2)'
                        }`,
                        color: isPresent ? '#2a9d8f' : '#3db8ac',
                      }}
                    >
                      {isPresent
                        ? '✓ Inscrit – Annuler'
                        : '+ Signer ma présence'}
                    </button>
                  )}
                </div>
                {/* Expanded: list adherents */}
                {selectedSession === `${slot.id}__${date}` &&
                  sess.adherents.length > 0 && (
                    <div
                      style={{
                        marginTop: 12,
                        borderTop: '1px solid #1e1e2e',
                        paddingTop: 12,
                      }}
                    >
                      <div
                        style={{
                          fontSize: 11,
                          color: '#555',
                          fontWeight: 700,
                          letterSpacing: 1,
                          textTransform: 'uppercase',
                          marginBottom: 6,
                        }}
                      >
                        Adhérents présents
                      </div>
                      <div
                        style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}
                      >
                        {sess.adherents.map((aid) => {
                          const u = users.find((x) => x.id === aid);
                          return u ? (
                            <div
                              key={aid}
                              style={{
                                background: 'rgba(42,157,143,.08)',
                                border: '1px solid rgba(42,157,143,.2)',
                                borderRadius: 20,
                                padding: '3px 10px',
                                fontSize: 12,
                                color: '#2a9d8f',
                              }}
                            >
                              {u.name}
                            </div>
                          ) : null;
                        })}
                      </div>
                    </div>
                  )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
// ─── ADMIN ───────────────────────────────────────────────────────────────────
function AdminPage({ users, addUser, deleteUser, clubInfo, updateClubInfo }) {
  const [tab, setTab] = useState('users');
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'adherent',
  });
  const [editInfo, setEditInfo] = useState(clubInfo);
  const [msg, setMsg] = useState('');
  const handleAdd = () => {
    if (!form.name || !form.email || !form.password) {
      setMsg('Tous les champs sont requis');
      return;
    }
    if (users.find((u) => u.email === form.email)) {
      setMsg('Email déjà utilisé');
      return;
    }
    addUser(form);
    setForm({ name: '', email: '', password: '', role: 'adherent' });
    setMsg('✓ Utilisateur créé');
    setTimeout(() => setMsg(''), 3000);
  };
  const handleSaveInfo = () => {
    updateClubInfo(editInfo);
    setMsg('✓ Informations enregistrées');
    setTimeout(() => setMsg(''), 3000);
  };
  const roleColors = {
    admin: '#e63946',
    coach: '#f4a261',
    adherent: '#2a9d8f',
  };
  const roleLabels = { admin: 'Admin', coach: 'Coach', adherent: 'Adhérent' };
  return (
    <div className="slide-in">
      <h1
        style={{
          fontFamily: "'Barlow Condensed', sans-serif",
          fontWeight: 900,
          fontSize: 32,
          marginBottom: 24,
        }}
      >
        ADMINISTRATION <span style={{ color: '#e63946' }}>CLUB</span>
      </h1>
      <div
        style={{
          display: 'flex',
          gap: 4,
          marginBottom: 24,
          background: '#0f0f18',
          padding: 4,
          borderRadius: 10,
          width: 'fit-content',
        }}
      >
        {['users', 'info'].map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            style={{
              padding: '8px 20px',
              borderRadius: 8,
              fontWeight: 700,
              fontSize: 13,
              background: tab === t ? '#e63946' : 'transparent',
              color: tab === t ? '#fff' : '#666',
              transition: 'all .2s',
            }}
          >
            {t === 'users' ? '👥 Utilisateurs' : '🏛️ Infos Club'}
          </button>
        ))}
      </div>
      {msg && (
        <div
          style={{
            background: msg.startsWith('✓')
              ? 'rgba(42,157,143,.1)'
              : 'rgba(230,57,70,.1)',
            border: `1px solid ${
              msg.startsWith('✓') ? 'rgba(42,157,143,.3)' : 'rgba(230,57,70,.3)'
            }`,
            color: msg.startsWith('✓') ? '#2a9d8f' : '#e63946',
            borderRadius: 8,
            padding: '10px 16px',
            marginBottom: 16,
            fontSize: 13,
            fontWeight: 600,
          }}
        >
          {msg}
        </div>
      )}
      {tab === 'users' && (
        <div
          style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: 24 }}
        >
          {/* Add user */}
          <div
            style={{
              background: '#0f0f18',
              border: '1px solid #1e1e2e',
              borderRadius: 12,
              padding: 24,
            }}
          >
            <h2
              style={{
                fontFamily: "'Barlow Condensed', sans-serif",
                fontWeight: 700,
                fontSize: 20,
                marginBottom: 20,
                color: '#f0ede8',
              }}
            >
              Créer un utilisateur
            </h2>
            {[
              {
                label: 'Nom complet',
                key: 'name',
                type: 'text',
                placeholder: 'Prénom Nom',
              },
              {
                label: 'Email',
                key: 'email',
                type: 'email',
                placeholder: 'email@exemple.fr',
              },
              {
                label: 'Mot de passe',
                key: 'password',
                type: 'text',
                placeholder: 'mot de passe',
              },
            ].map((f) => (
              <div key={f.key} style={{ marginBottom: 14 }}>
                <label
                  style={{
                    display: 'block',
                    fontSize: 11,
                    fontWeight: 700,
                    color: '#555',
                    letterSpacing: 1,
                    marginBottom: 5,
                    textTransform: 'uppercase',
                  }}
                >
                  {f.label}
                </label>
                <input
                  type={f.type}
                  value={form[f.key]}
                  placeholder={f.placeholder}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, [f.key]: e.target.value }))
                  }
                  style={{
                    width: '100%',
                    background: '#16161f',
                    border: '1px solid #2a2a3a',
                    color: '#f0ede8',
                    borderRadius: 8,
                    padding: '9px 12px',
                    fontSize: 13,
                    outline: 'none',
                  }}
                />
              </div>
            ))}
            <div style={{ marginBottom: 20 }}>
              <label
                style={{
                  display: 'block',
                  fontSize: 11,
                  fontWeight: 700,
                  color: '#555',
                  letterSpacing: 1,
                  marginBottom: 5,
                  textTransform: 'uppercase',
                }}
              >
                Rôle
              </label>
              <select
                value={form.role}
                onChange={(e) =>
                  setForm((p) => ({ ...p, role: e.target.value }))
                }
                style={{
                  width: '100%',
                  background: '#16161f',
                  border: '1px solid #2a2a3a',
                  color: '#f0ede8',
                  borderRadius: 8,
                  padding: '9px 12px',
                  fontSize: 13,
                  outline: 'none',
                }}
              >
                <option value="adherent">Adhérent</option>
                <option value="coach">Coach</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            <button
              onClick={handleAdd}
              style={{
                width: '100%',
                background: '#e63946',
                color: '#fff',
                fontWeight: 700,
                padding: '11px',
                borderRadius: 8,
                fontSize: 13,
                letterSpacing: 1,
              }}
            >
              + Créer l'utilisateur
            </button>
          </div>
          {/* Users list */}
          <div
            style={{
              background: '#0f0f18',
              border: '1px solid #1e1e2e',
              borderRadius: 12,
              padding: 24,
            }}
          >
            <h2
              style={{
                fontFamily: "'Barlow Condensed', sans-serif",
                fontWeight: 700,
                fontSize: 20,
                marginBottom: 20,
              }}
            >
              Membres ({users.length})
            </h2>
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 8,
                maxHeight: 440,
                overflowY: 'auto',
              }}
            >
              {users.map((u) => (
                <div
                  key={u.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    background: '#16161f',
                    borderRadius: 8,
                    padding: '10px 14px',
                  }}
                >
                  <div
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: '50%',
                      background: `${roleColors[u.role]}22`,
                      border: `2px solid ${roleColors[u.role]}44`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 16,
                      flexShrink: 0,
                    }}
                  >
                    {u.role === 'admin'
                      ? '⚙️'
                      : u.role === 'coach'
                      ? '🥋'
                      : '👤'}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div
                      style={{
                        fontWeight: 600,
                        fontSize: 14,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {u.name}
                    </div>
                    <div
                      style={{
                        fontSize: 11,
                        color: '#555',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {u.email}
                    </div>
                  </div>
                  <div
                    style={{
                      fontSize: 11,
                      fontWeight: 700,
                      color: roleColors[u.role],
                      background: `${roleColors[u.role]}18`,
                      padding: '3px 8px',
                      borderRadius: 20,
                      flexShrink: 0,
                    }}
                  >
                    {roleLabels[u.role]}
                  </div>
                  {u.id !== 'admin' && (
                    <button
                      onClick={() => deleteUser(u.id)}
                      style={{
                        background: 'rgba(230,57,70,.1)',
                        color: '#e63946',
                        width: 28,
                        height: 28,
                        borderRadius: 6,
                        fontWeight: 700,
                        fontSize: 14,
                        flexShrink: 0,
                      }}
                    >
                      ×
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
      {tab === 'info' && (
        <div
          style={{
            background: '#0f0f18',
            border: '1px solid #1e1e2e',
            borderRadius: 12,
            padding: 28,
            maxWidth: 700,
          }}
        >
          <h2
            style={{
              fontFamily: "'Barlow Condensed', sans-serif",
              fontWeight: 700,
              fontSize: 20,
              marginBottom: 24,
            }}
          >
            Informations du club
          </h2>
          <div
            style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}
          >
            {[
              { label: 'Nom du club', key: 'name' },
              { label: 'Téléphone', key: 'phone' },
              { label: 'Adresse', key: 'address' },
              { label: 'Email', key: 'email' },
              { label: 'Horaires', key: 'hours' },
              { label: 'Facebook', key: 'facebook' },
              { label: 'Instagram', key: 'instagram' },
            ].map((f) => (
              <div
                key={f.key}
                style={{
                  gridColumn: ['address', 'hours'].includes(f.key)
                    ? '1 / -1'
                    : undefined,
                }}
              >
                <label
                  style={{
                    display: 'block',
                    fontSize: 11,
                    fontWeight: 700,
                    color: '#555',
                    letterSpacing: 1,
                    marginBottom: 5,
                    textTransform: 'uppercase',
                  }}
                >
                  {f.label}
                </label>
                <input
                  value={editInfo[f.key] || ''}
                  onChange={(e) =>
                    setEditInfo((p) => ({ ...p, [f.key]: e.target.value }))
                  }
                  style={{
                    width: '100%',
                    background: '#16161f',
                    border: '1px solid #2a2a3a',
                    color: '#f0ede8',
                    borderRadius: 8,
                    padding: '9px 12px',
                    fontSize: 13,
                    outline: 'none',
                  }}
                />
              </div>
            ))}
          </div>
          <div style={{ gridColumn: '1 / -1', marginTop: 16 }}>
            <label
              style={{
                display: 'block',
                fontSize: 11,
                fontWeight: 700,
                color: '#555',
                letterSpacing: 1,
                marginBottom: 5,
                textTransform: 'uppercase',
              }}
            >
              Description
            </label>
            <textarea
              value={editInfo.description || ''}
              rows={4}
              onChange={(e) =>
                setEditInfo((p) => ({ ...p, description: e.target.value }))
              }
              style={{
                width: '100%',
                background: '#16161f',
                border: '1px solid #2a2a3a',
                color: '#f0ede8',
                borderRadius: 8,
                padding: '9px 12px',
                fontSize: 13,
                outline: 'none',
                resize: 'vertical',
              }}
            />
          </div>
          <button
            onClick={handleSaveInfo}
            style={{
              marginTop: 20,
              background: '#e63946',
              color: '#fff',
              fontWeight: 700,
              padding: '11px 28px',
              borderRadius: 8,
              fontSize: 13,
              letterSpacing: 1,
            }}
          >
            Enregistrer
          </button>
        </div>
      )}
    </div>
  );
}
// ─── INFO PAGE ────────────────────────────────────────────────────────────────
function InfoPage({ clubInfo }) {
  const slots = SCHEDULE;
  return (
    <div className="slide-in">
      <h1
        style={{
          fontFamily: "'Barlow Condensed', sans-serif",
          fontWeight: 900,
          fontSize: 32,
          marginBottom: 28,
        }}
      >
        INFOS <span style={{ color: '#e63946' }}>CLUB</span>
      </h1>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
        {/* Club card */}
        <div
          style={{
            background: '#0f0f18',
            border: '1px solid #1e1e2e',
            borderRadius: 12,
            padding: 28,
            gridColumn: '1 / -1',
          }}
        >
          <div style={{ display: 'flex', gap: 20, alignItems: 'flex-start' }}>
            <div style={{ fontSize: 48 }}>🥊</div>
            <div style={{ flex: 1 }}>
              <h2
                style={{
                  fontFamily: "'Barlow Condensed', sans-serif",
                  fontWeight: 900,
                  fontSize: 26,
                  color: '#e63946',
                  marginBottom: 8,
                }}
              >
                {clubInfo.name}
              </h2>
              <p
                style={{
                  color: '#aaa',
                  fontSize: 14,
                  lineHeight: 1.7,
                  maxWidth: 600,
                }}
              >
                {clubInfo.description}
              </p>
            </div>
          </div>
        </div>
        {/* Contact */}
        <div
          style={{
            background: '#0f0f18',
            border: '1px solid #1e1e2e',
            borderRadius: 12,
            padding: 24,
          }}
        >
          <h3
            style={{
              fontFamily: "'Barlow Condensed', sans-serif",
              fontWeight: 700,
              fontSize: 18,
              marginBottom: 16,
              color: '#f4a261',
            }}
          >
            📍 Contact
          </h3>
          {[
            { icon: '📌', val: clubInfo.address },
            { icon: '📞', val: clubInfo.phone },
            { icon: '✉️', val: clubInfo.email },
            { icon: '🕐', val: clubInfo.hours },
            { icon: '📘', val: clubInfo.facebook },
            { icon: '📸', val: clubInfo.instagram },
          ]
            .filter((x) => x.val)
            .map((item, i) => (
              <div
                key={i}
                style={{
                  display: 'flex',
                  gap: 10,
                  marginBottom: 10,
                  fontSize: 13,
                  color: '#ccc',
                }}
              >
                <span>{item.icon}</span>
                <span>{item.val}</span>
              </div>
            ))}
        </div>
        {/* Schedule */}
        <div
          style={{
            background: '#0f0f18',
            border: '1px solid #1e1e2e',
            borderRadius: 12,
            padding: 24,
          }}
        >
          <h3
            style={{
              fontFamily: "'Barlow Condensed', sans-serif",
              fontWeight: 700,
              fontSize: 18,
              marginBottom: 16,
              color: '#2a9d8f',
            }}
          >
            🗓️ Créneaux
          </h3>
          {slots.map((s) => (
            <div
              key={s.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                marginBottom: 10,
              }}
            >
              <div
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  background: s.color,
                  flexShrink: 0,
                }}
              />
              <div>
                <span
                  style={{ fontWeight: 700, color: '#f0ede8', fontSize: 13 }}
                >
                  {s.day} {s.time}
                </span>
                <span
                  style={{
                    marginLeft: 8,
                    fontSize: 12,
                    color: s.color,
                    background: `${s.color}18`,
                    padding: '2px 8px',
                    borderRadius: 20,
                  }}
                >
                  {s.label}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
