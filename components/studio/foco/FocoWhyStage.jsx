'use client';

import { useState } from 'react';
import { FOCO_COPY, FOCO_INVOICE, FOCO_MILESTONES } from './focoData';
import s from './Foco.module.css';

const LEGACY_RING_LABELS = [
  'DOC_ID', 'SOC_01', 'CTA_ERP', 'CENTRO_C', 'IVA_COD', 'ORD_REF',
  'LOTE_04', 'USR_AUTH', 'NIVEL_2', 'MONEDA', 'PROVEED', 'ALMACEN',
];

const TENANT_NODES = [
  { x: 125.3, y: 125.3, label: 'SharePoint', lx: 102, ly: 105, anchor: 'middle' },
  { x: 113.4, y: 321.1, label: 'Dataverse', lx: 92, ly: 342, anchor: 'middle' },
  { x: 346.6, y: 321.1, label: 'DLP', lx: 368, ly: 342, anchor: 'middle' },
  { x: 230, y: 378, label: 'Teams', lx: 230, ly: 400, anchor: 'middle' },
];

const f2 = (n) => Number(n.toFixed(2));

/**
 * Section 2 («Por qué NeuralBI») for Prototype 1 («Foco»).
 * Inspired by Anime.js's morphing dial: the exact circular optical instrument from the hero
 * reconfigures its internal mechanics to visually prove each of the 3 reasons.
 */
export default function FocoWhyStage({ lang, manifesto }) {
  const c = FOCO_COPY[lang];
  const [active, setActive] = useState(0);
  const [agentStep, setAgentStep] = useState(3);
  const [milestoneIdx, setMilestoneIdx] = useState(3);
  const [approved, setApproved] = useState(false);

  const activeMilestone = FOCO_MILESTONES[milestoneIdx] || FOCO_MILESTONES[3];

  const handleKeyDown = (event, index) => {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    event.preventDefault();
    const delta = event.key === 'ArrowDown' ? 1 : -1;
    setActive((index + delta + 3) % 3);
  };

  return (
    <section id="why" className={s.whySection} aria-labelledby="foco-why-heading">
      <div className={s.container}>
        <div className={s.whyHeader}>
          <h2 id="foco-why-heading" className={s.whyTitle}>
            {manifesto.sectionTitle}
          </h2>
          <p className={s.whySubtitle}>{manifesto.sectionSubtitle}</p>
        </div>

        <div className={s.whyGrid}>
          {/* Left column: 3 interactive chapters */}
          <div className={s.chapterRail} role="tablist" aria-label={c.whyAria}>
            {manifesto.cards.map((card, index) => {
              const selected = active === index;
              return (
                <button
                  key={card.id}
                  type="button"
                  role="tab"
                  id={`foco-reason-tab-${index}`}
                  aria-selected={selected}
                  aria-controls={`foco-reason-panel-${index}`}
                  tabIndex={selected ? 0 : -1}
                  className={selected ? `${s.chapterBtn} ${s.chapterBtnActive}` : s.chapterBtn}
                  onClick={() => setActive(index)}
                  onKeyDown={(e) => handleKeyDown(e, index)}
                >
                  <span className={s.chapterBar} aria-hidden="true" />
                  <h3 className={s.chapterTitle}>{card.title}</h3>
                  <p className={s.chapterBody}>{card.body}</p>
                  <span className={s.chapterMeta}>{c.reasonsMeta[index]}</span>
                </button>
              );
            })}
          </div>

          {/* Right column: Morphing Optical Instrument */}
          <div
            className={s.instrumentStage}
            role="tabpanel"
            id={`foco-reason-panel-${active}`}
            aria-labelledby={`foco-reason-tab-${active}`}
          >
            <div className={s.instrumentMetaTop}>
              <span className={s.instrumentBadge}>
                {active === 0 ? c.agent.badge : active === 1 ? c.speed.badge : c.adoption.badge}
              </span>
              <span className={s.instrumentCounter}>
                {active === 0
                  ? `${FOCO_INVOICE.totalMs} ms`
                  : active === 1
                    ? activeMilestone[lang].tag
                    : approved
                      ? 'Dataverse · 42 ms'
                      : 'Power Apps + React'}
              </span>
            </div>

            <div className={s.lensShell} data-mode={active}>
              {/* Calibrated SVG Bezel shared across all 3 reasons */}
              <svg className={s.lensSvg} viewBox="0 0 460 460" aria-hidden="true">
                <circle cx="230" cy="230" r="218" fill="#060807" stroke="#222924" strokeWidth="1" />
                <circle cx="230" cy="230" r="196" fill="none" stroke="#181f1b" strokeWidth="1" />
                {Array.from({ length: 72 }, (_, i) => {
                  const a = (i / 72) * Math.PI * 2;
                  const major = i % 6 === 0;
                  const r1 = major ? 202 : 208;
                  const r2 = 216;
                  return (
                    <line
                      key={i}
                      x1={f2(230 + Math.cos(a) * r1)}
                      y1={f2(230 + Math.sin(a) * r1)}
                      x2={f2(230 + Math.cos(a) * r2)}
                      y2={f2(230 + Math.sin(a) * r2)}
                      stroke={major ? '#7f8f84' : '#2d3731'}
                      strokeWidth={major ? 1.2 : 0.8}
                    />
                  );
                })}

                {/* MODE 0: Tenant Perimeter Shield */}
                {active === 0 && (
                  <g>
                    {/* Crisp double Volt tenant perimeter wall */}
                    <circle
                      cx="230"
                      cy="230"
                      r="156"
                      fill="rgba(198,255,52,0.03)"
                      stroke="#c6ff34"
                      strokeWidth="1.6"
                    />
                    <circle
                      cx="230"
                      cy="230"
                      r="148"
                      fill="none"
                      stroke="rgba(198,255,52,0.24)"
                      strokeWidth="1"
                      strokeDasharray="4 4"
                    />
                    {/* Blocked external LLM egress line colliding cleanly at the tenant ring */}
                    <line
                      x1="344"
                      y1="124"
                      x2="412"
                      y2="60"
                      stroke="#ff6a55"
                      strokeWidth="1.6"
                      strokeDasharray="4 4"
                    />
                    <circle cx="344" cy="124" r="11" fill="#180a08" stroke="#ff6a55" strokeWidth="1.2" />
                    <line x1="339" y1="119" x2="349" y2="129" stroke="#ff6a55" strokeWidth="1.8" />
                    <line x1="349" y1="119" x2="339" y2="129" stroke="#ff6a55" strokeWidth="1.8" />

                    {/* 4 visible internal trusted system links & calibrated labels */}
                    {TENANT_NODES.map((node, i) => {
                      const lit = agentStep >= i;
                      return (
                        <g key={node.label}>
                          <line
                            x1={node.x}
                            y1={node.y}
                            x2="230"
                            y2="230"
                            stroke={lit ? '#c6ff34' : '#313c35'}
                            strokeWidth={lit ? 1.4 : 1}
                            strokeDasharray={lit ? undefined : '3 3'}
                          />
                          <circle
                            cx={node.x}
                            cy={node.y}
                            r={lit ? 5 : 4}
                            fill={lit ? '#c6ff34' : '#131915'}
                            stroke={lit ? '#c6ff34' : '#536459'}
                            strokeWidth="1.2"
                          />
                          <text
                            x={node.lx}
                            y={node.ly}
                            textAnchor={node.anchor}
                            fill={lit ? '#d7e3da' : '#738078'}
                            fontSize="9.5"
                            fontFamily="ui-monospace, SFMono-Regular, monospace"
                          >
                            {node.label}
                          </text>
                        </g>
                      );
                    })}
                  </g>
                )}

                {/* MODE 1: 13-Week Quarter vs 6-Week NeuralBI Orbital Chronograph */}
                {active === 1 && (
                  <g>
                    {/* Subtle calibrated scale markers S1, S6, S13 */}
                    {[
                      { deg: -135, txt: c.speed.markers[0], volt: true },
                      { deg: -10, txt: c.speed.markers[1], volt: true },
                      { deg: 135, txt: c.speed.markers[2], volt: false },
                    ].map((mk) => {
                      const rad = ((mk.deg - 90) * Math.PI) / 180;
                      const mx = f2(230 + Math.cos(rad) * 184);
                      const my = f2(230 + Math.sin(rad) * 184);
                      return (
                        <text
                          key={mk.txt}
                          x={mx}
                          y={my}
                          textAnchor="middle"
                          dominantBaseline="middle"
                          fill={mk.volt ? '#c6ff34' : '#7d8880'}
                          fontSize="10"
                          fontFamily="ui-monospace, SFMono-Regular, monospace"
                        >
                          {mk.txt}
                        </text>
                      );
                    })}

                    {/* 13 week segments around the full 270deg chronograph arc */}
                    {Array.from({ length: 13 }, (_, w) => {
                      const startDeg = -135 + w * (270 / 13);
                      const endDeg = startDeg + 270 / 13 - 2.6;
                      const toXY = (r, deg) => {
                        const rad = ((deg - 90) * Math.PI) / 180;
                        return [230 + Math.cos(rad) * r, 230 + Math.sin(rad) * r];
                      };
                      const [x1, y1] = toXY(162, startDeg);
                      const [x2, y2] = toXY(162, endDeg);
                      const fast = w < 6;
                      return (
                        <path
                          key={w}
                          d={`M ${x1.toFixed(1)} ${y1.toFixed(1)} A 162 162 0 0 1 ${x2.toFixed(1)} ${y2.toFixed(1)}`}
                          fill="none"
                          stroke={fast ? '#c6ff34' : '#2d3630'}
                          strokeWidth={fast ? 8 : 5}
                          strokeLinecap="butt"
                        />
                      );
                    })}
                    {/* Precision watchmaker needle pointing to selected milestone */}
                    <g
                      className={s.chronoNeedle}
                      style={{ transform: `rotate(${activeMilestone.angleDeg}deg)` }}
                    >
                      <line x1="230" y1="242" x2="230" y2="82" stroke="#ffffff" strokeWidth="1.6" />
                      <circle cx="230" cy="82" r="4.5" fill="#c6ff34" />
                    </g>
                    <circle cx="230" cy="230" r="6.5" fill="#060807" stroke="#c6ff34" strokeWidth="1.8" />
                  </g>
                )}

                {/* MODE 2: Legacy Chaos Ring vs Crisp Central Power Apps Lens */}
                {active === 2 && (
                  <g>
                    <circle
                      cx="230"
                      cy="230"
                      r="144"
                      fill={approved ? 'rgba(198,255,52,0.035)' : 'rgba(255,255,255,0.01)'}
                      stroke={approved ? '#c6ff34' : '#333d37'}
                      strokeWidth={approved ? 1.8 : 1.2}
                    />
                    {LEGACY_RING_LABELS.map((code, idx) => {
                      const a = (idx / LEGACY_RING_LABELS.length) * Math.PI * 2 - Math.PI / 2;
                      const x = f2(230 + Math.cos(a) * 186);
                      const y = f2(230 + Math.sin(a) * 186);
                      return (
                        <text
                          key={code}
                          x={x}
                          y={y}
                          textAnchor="middle"
                          dominantBaseline="middle"
                          fill={approved ? '#2a332d' : '#738178'}
                          fontSize="8.2"
                          fontFamily="ui-monospace, SFMono-Regular, monospace"
                        >
                          {code}
                        </text>
                      );
                    })}
                  </g>
                )}
              </svg>

              {/* Crisp HTML Centerpiece anchored cleanly inside the lens */}
              {active === 0 && (
                <div className={s.lensOverlay}>
                  <span className={s.blockedChip}>
                    {c.agent.blockedLabel} · {c.agent.blockedSub}
                  </span>
                  <div className={s.coreCard}>
                    <span className={s.coreCardId}>{FOCO_INVOICE.id}</span>
                    <span className={s.coreCardSupplier}>{FOCO_INVOICE.supplier}</span>
                    <div className={s.coreCardMath}>
                      <span>${FOCO_INVOICE.total.toLocaleString('en-US')}</span>
                      <span className={s.coreCardDelta}>+${FOCO_INVOICE.variance.toLocaleString('en-US')}</span>
                    </div>
                  </div>
                </div>
              )}

              {active === 1 && (
                <div className={s.lensOverlay}>
                  <div className={s.chronoReadout}>
                    <span className={s.chronoNum}>{c.speed.centerNum}</span>
                    <span className={s.chronoUnit}>{c.speed.centerUnit}</span>
                    <span className={s.chronoCompare}>{c.speed.traditional}</span>
                  </div>
                </div>
              )}

              {active === 2 && (
                <div className={s.lensOverlay}>
                  <div className={approved ? `${s.pcfCard} ${s.pcfCardDone}` : s.pcfCard}>
                    <span className={s.pcfMeta}>{c.adoption.legacyNote}</span>
                    <span className={s.pcfTitle}>{c.adoption.orderTitle}</span>
                    <span className={s.pcfDetail}>{c.adoption.orderDetail}</span>
                    <button
                      type="button"
                      className={approved ? `${s.pcfBtn} ${s.pcfBtnDone}` : s.pcfBtn}
                      onClick={() => setApproved((prev) => !prev)}
                    >
                      {approved ? c.adoption.approvedBtn : c.adoption.approveBtn}
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Bottom Interactive Controls tailored to the active proof */}
            {active === 0 && (
              <div className={s.proofFoot}>
                <div className={s.stepPills}>
                  {c.agent.steps.map((label, idx) => (
                    <button
                      key={label}
                      type="button"
                      className={agentStep === idx ? `${s.stepPill} ${s.stepPillActive}` : s.stepPill}
                      aria-pressed={agentStep === idx}
                      onClick={() => setAgentStep(idx)}
                    >
                      <span>{label}</span>
                      <span className={s.monoDim}>{FOCO_INVOICE.stepsMs[idx]} ms</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {active === 1 && (
              <div className={s.proofFoot}>
                <div className={s.milestoneRow}>
                  {FOCO_MILESTONES.map((m, idx) => (
                    <button
                      key={m.week}
                      type="button"
                      className={milestoneIdx === idx ? `${s.msBtn} ${s.msBtnActive}` : s.msBtn}
                      aria-pressed={milestoneIdx === idx}
                      onClick={() => setMilestoneIdx(idx)}
                    >
                      <span className={s.msTag}>{m[lang].tag}</span>
                      <span className={s.msName}>{m[lang].title}</span>
                    </button>
                  ))}
                </div>
                <p className={s.proofSummary}>{activeMilestone[lang].detail}</p>
              </div>
            )}

            {active === 2 && (
              <div className={s.proofFoot}>
                <div className={s.adoptionFootRow}>
                  <span className={s.adoptionStat}>{c.adoption.statLeft}</span>
                  <span className={approved ? s.adoptionStatVolt : s.monoDim}>
                    {approved ? c.adoption.approvedBtn : c.adoption.statRight}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Clean transition strip closing the 2-section prototype */}
        <div className={s.closingStrip}>
          <div>
            <p className={s.closingHeading}>{c.nextCta.heading}</p>
            <p className={s.closingBody}>{c.nextCta.body}</p>
          </div>
          <a href="/NeuralBI/#contact" className={s.primaryPill}>
            <span className={s.pillDot} aria-hidden="true" />
            <span>{c.nextCta.action}</span>
          </a>
        </div>
      </div>
    </section>
  );
}
