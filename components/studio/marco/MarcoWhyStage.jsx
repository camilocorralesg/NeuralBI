'use client';

import { useState } from 'react';
import {
  MARCO_CASE,
  MARCO_COPY,
  MARCO_LEGACY_GRID,
  MARCO_SOURCES,
  MARCO_SPRINTS,
} from './marcoData';
import s from './Marco.module.css';

/**
 * Section 2 («Por qué NeuralBI») for Prototype 2 («Marco»).
 * Inspired by Hone's stepped precision transition + Subframe's convergent product workspace:
 * three genuinely distinct interactive evidence stages (tenant convergence, 13-week proportional
 * ruler, and a hardware-accelerated clip-path Before/After UI comparator).
 */
export default function MarcoWhyStage({ lang, manifesto }) {
  const c = MARCO_COPY[lang];
  const [activeTab, setActiveTab] = useState(0);
  const [selectedSource, setSelectedSource] = useState('invoice');
  const [selectedSprint, setSelectedSprint] = useState('prod');
  const [splitPct, setSplitPct] = useState(50);
  const [orderDone, setOrderDone] = useState(false);

  const activeReason = manifesto.cards[activeTab] || manifesto.cards[0];
  const sprintObj = MARCO_SPRINTS.find((sp) => sp.id === selectedSprint) || MARCO_SPRINTS[3];

  const handleTabKeyDown = (event, idx) => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    event.preventDefault();
    const delta = event.key === 'ArrowRight' ? 1 : -1;
    setActiveTab((idx + delta + 3) % 3);
  };

  return (
    <section id="why" className={s.whySection} aria-labelledby="marco-why-heading">
      {/* Hone-inspired disciplined stepped architectural transition seam */}
      <div className={s.seamBands} aria-hidden="true">
        <span className={s.seamBand1} />
        <span className={s.seamBand2} />
        <span className={s.seamBandVolt} />
      </div>

      <div className={s.container}>
        <div className={s.whyHead}>
          <h2 id="marco-why-heading" className={s.whyTitle}>
            {manifesto.sectionTitle}
          </h2>
          <p className={s.whySubtitle}>{manifesto.sectionSubtitle}</p>
        </div>

        {/* Full-width 3-reason architectural selector bar */}
        <div className={s.reasonTabs} role="tablist" aria-label={c.tabsAria}>
          {manifesto.cards.map((card, index) => {
            const selected = activeTab === index;
            return (
              <button
                key={card.id}
                type="button"
                role="tab"
                id={`marco-tab-${index}`}
                aria-selected={selected}
                aria-controls={`marco-stage-${index}`}
                tabIndex={selected ? 0 : -1}
                className={selected ? `${s.reasonTab} ${s.reasonTabActive}` : s.reasonTab}
                onClick={() => setActiveTab(index)}
                onKeyDown={(e) => handleTabKeyDown(e, index)}
              >
                <span className={s.reasonTabTitle}>{card.title}</span>
              </button>
            );
          })}
        </div>

        {/* Monumental Interactive Architectural Evidence Stage */}
        <div
          className={s.stageFrame}
          role="tabpanel"
          id={`marco-stage-${activeTab}`}
          aria-labelledby={`marco-tab-${activeTab}`}
        >
          <div className={s.stageTop}>
            <p className={s.stageLeadCopy}>{activeReason.body}</p>
            <span className={s.stageBadge}>
              {activeTab === 0
                ? c.stage1.badge
                : activeTab === 1
                  ? c.stage2.badge
                  : c.stage3.badge}
            </span>
          </div>

          {/* STAGE 1: Subframe-inspired 3 corporate sources converging into 1 Copilot Tenant Sheet */}
          {activeTab === 0 && (
            <div className={s.convergeGrid}>
              <div className={s.sourceStack}>
                {MARCO_SOURCES.map((src) => {
                  const active = selectedSource === src.id;
                  return (
                    <button
                      key={src.id}
                      type="button"
                      className={active ? `${s.sourceCard} ${s.sourceCardActive}` : s.sourceCard}
                      aria-pressed={active}
                      onClick={() => setSelectedSource(src.id)}
                    >
                      <span className={s.sourceSystem}>{src[lang].system}</span>
                      <span className={s.sourceName}>{src[lang].title}</span>
                      <span className={s.sourceMeta}>{src[lang].meta}</span>
                    </button>
                  );
                })}
              </div>

              {/* Clean architectural convergence connector SVG */}
              <svg className={s.convergeLines} viewBox="0 0 88 260" preserveAspectRatio="none" aria-hidden="true">
                <path
                  d="M 4 42 C 46 42, 46 130, 82 130"
                  fill="none"
                  stroke={selectedSource === 'invoice' ? '#c6ff34' : '#3a463f'}
                  strokeWidth={selectedSource === 'invoice' ? 2.2 : 1.25}
                />
                <path
                  d="M 4 130 L 82 130"
                  fill="none"
                  stroke={selectedSource === 'contract' ? '#c6ff34' : '#3a463f'}
                  strokeWidth={selectedSource === 'contract' ? 2.2 : 1.25}
                />
                <path
                  d="M 4 218 C 46 218, 46 130, 82 130"
                  fill="none"
                  stroke={selectedSource === 'dlp' ? '#c6ff34' : '#3a463f'}
                  strokeWidth={selectedSource === 'dlp' ? 2.2 : 1.25}
                />
                <circle cx="4" cy="42" r="3" fill={selectedSource === 'invoice' ? '#c6ff34' : '#4a574f'} />
                <circle cx="4" cy="130" r="3" fill={selectedSource === 'contract' ? '#c6ff34' : '#4a574f'} />
                <circle cx="4" cy="218" r="3" fill={selectedSource === 'dlp' ? '#c6ff34' : '#4a574f'} />
                <circle cx="82" cy="130" r="8" fill="rgba(198,255,52,0.14)" />
                <circle cx="82" cy="130" r="4" fill="#c6ff34" />
              </svg>

              <div className={s.tenantSheet}>
                <div className={s.tenantSheetBar}>
                  <span className={s.tenantSheetTitle}>{c.stage1.sheetTitle}</span>
                  <span className={s.voltTag}>Zero-Trust</span>
                </div>

                <dl className={s.sheetLedger}>
                  <div
                    className={
                      selectedSource === 'invoice'
                        ? `${s.sheetRow} ${s.sheetRowLit}`
                        : s.sheetRow
                    }
                  >
                    <dt>{c.stage1.rowInvoice}</dt>
                    <dd>${MARCO_CASE.total.toLocaleString('en-US')}</dd>
                  </div>
                  <div
                    className={
                      selectedSource === 'contract'
                        ? `${s.sheetRow} ${s.sheetRowLit}`
                        : s.sheetRow
                    }
                  >
                    <dt>{c.stage1.rowContract}</dt>
                    <dd>${MARCO_CASE.contractTotal.toLocaleString('en-US')}</dd>
                  </div>
                  <div className={`${s.sheetRow} ${s.sheetRowWarn}`}>
                    <dt>{c.stage1.rowVariance}</dt>
                    <dd>+${MARCO_CASE.variance.toLocaleString('en-US')}</dd>
                  </div>
                  <div
                    className={
                      selectedSource === 'dlp' ? `${s.sheetRow} ${s.sheetRowLit}` : s.sheetRow
                    }
                  >
                    <dt>{c.stage1.rowDlp}</dt>
                    <dd className={s.voltInline}>{c.stage1.dlpValue}</dd>
                  </div>
                </dl>

                <div className={s.sheetFoot}>{c.stage1.actionLine}</div>
              </div>
            </div>
          )}

          {/* STAGE 2: Proportional 13-Week Architectural Gantt Ruler */}
          {activeTab === 1 && (
            <div className={s.ganttWrap}>
              <div className={s.weekAxis} aria-hidden="true">
                {Array.from({ length: MARCO_CASE.quarterWeeks }, (_, i) => (
                  <span
                    key={i}
                    className={i < MARCO_CASE.neuralWeeks ? s.weekTickActive : s.weekTick}
                  >
                    {c.stage2.weekPrefix}
                    {i + 1}
                  </span>
                ))}
              </div>

              <div className={s.ganttTrackRow}>
                <div className={s.ganttLabelLine}>
                  <span>{c.stage2.tradRow}</span>
                  <span className={s.monoMuted}>{c.stage2.tradMeta}</span>
                </div>
                <div className={s.ganttBarBg}>
                  <div className={s.ganttBarTraditional} />
                </div>
              </div>

              <div className={s.ganttTrackRow}>
                <div className={s.ganttLabelLine}>
                  <span>{c.stage2.neuralRow}</span>
                  <span className={s.voltTag}>{c.stage2.neuralMeta}</span>
                </div>
                <div className={s.ganttSplitGrid}>
                  {MARCO_SPRINTS.map((sprint) => {
                    const active = selectedSprint === sprint.id;
                    return (
                      <button
                        key={sprint.id}
                        type="button"
                        className={active ? `${s.sprintBlock} ${s.sprintBlockActive}` : s.sprintBlock}
                        style={{
                          gridColumn: `${sprint.startCol} / span ${sprint.spanCols}`,
                        }}
                        aria-pressed={active}
                        onClick={() => setSelectedSprint(sprint.id)}
                      >
                        <span className={s.sprintWin}>{sprint[lang].window}</span>
                        <span className={s.sprintName}>{sprint[lang].title}</span>
                      </button>
                    );
                  })}
                  <div className={s.recoveredSpan}>
                    <span>{c.stage2.savedLabel}</span>
                  </div>
                </div>
              </div>

              <div className={s.sprintReadout}>
                <span className={s.voltTag}>{sprintObj[lang].window}</span>
                <p className={s.sprintDetail}>{sprintObj[lang].detail}</p>
              </div>
            </div>
          )}

          {/* STAGE 3: Hardware-accelerated clip-path Before / After UI Comparator */}
          {activeTab === 2 && (
            <div className={s.compareShell}>
              <div className={s.compareStage}>
                {/* UNDER LAYER (RIGHT): Cluttered 14-field Legacy ERP Form */}
                <div className={s.legacyLayer} aria-hidden="true">
                  <div className={s.legacyTopBar}>
                    <span>{c.stage3.legacyHeaderLeft}</span>
                    <span>{c.stage3.legacyHeaderRight}</span>
                  </div>
                  <div className={s.legacyFields}>
                    {MARCO_LEGACY_GRID.map(([code, val]) => (
                      <div key={code} className={s.legacyField}>
                        <span className={s.legacyCode}>{code}</span>
                        <span className={s.legacyVal}>{val}</span>
                      </div>
                    ))}
                  </div>
                  <div className={s.legacyFoot}>{c.stage3.legacyNote}</div>
                </div>

                {/* TOP LAYER (LEFT): Clean NeuralBI Power Apps + React PCF Workspace clipped at splitPct */}
                <div
                  className={s.modernLayer}
                  style={{ clipPath: `inset(0 ${100 - splitPct}% 0 0)` }}
                >
                  <div className={s.modernAppShell}>
                    <div className={s.modernAppBar}>
                      <span className={s.modernAppTitle}>{c.stage3.appTopBar}</span>
                      <span className={s.voltTag}>{c.stage3.appStockBadge}</span>
                    </div>
                    <h4 className={s.modernOrderTitle}>{c.stage3.orderTitle}</h4>
                    <p className={s.modernOrderMeta}>{c.stage3.orderMeta}</p>
                    <div className={s.modernSpecs}>
                      <div className={s.modernSpecItem}>
                        <span className={s.monoMuted}>{c.stage3.appRoleLabel}</span>
                        <span>{c.stage3.appRoleVal}</span>
                      </div>
                      <div className={s.modernSpecItem}>
                        <span className={s.monoMuted}>{c.stage3.appEffortLabel}</span>
                        <span>{c.stage3.appEffortVal}</span>
                      </div>
                    </div>
                    <button
                      type="button"
                      className={orderDone ? `${s.modernAction} ${s.modernActionDone}` : s.modernAction}
                      onClick={() => setOrderDone((prev) => !prev)}
                    >
                      {orderDone ? c.stage3.orderDone : c.stage3.orderCta}
                    </button>
                  </div>
                </div>

                {/* Precision Volt vertical divider handle */}
                <div
                  className={s.splitLine}
                  style={{ left: `${splitPct}%` }}
                  aria-hidden="true"
                >
                  <span className={s.splitKnob}>↔</span>
                </div>

                {/* Accessible native range overlay for smooth drag & keyboard arrow control */}
                <input
                  type="range"
                  min={18}
                  max={82}
                  value={splitPct}
                  aria-label={c.stage3.sliderAria}
                  className={s.splitRange}
                  onChange={(e) => setSplitPct(Number(e.target.value))}
                />
              </div>

              <div className={s.compareLabels}>
                <span className={s.voltTag}>{c.stage3.leftLabel}</span>
                <span className={s.monoMuted}>{c.stage3.rightLabel}</span>
              </div>
            </div>
          )}
        </div>

        <div className={s.closingRow}>
          <div>
            <p className={s.closingTitle}>{c.closing.heading}</p>
            <p className={s.closingSub}>{c.closing.sub}</p>
          </div>
          <a href="/NeuralBI/#contact" className={s.voltBtn}>
            {c.closing.cta}
          </a>
        </div>
      </div>
    </section>
  );
}
