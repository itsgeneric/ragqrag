import React from 'react';
import 'katex/dist/katex.min.css';
import { BlockMath } from 'react-katex';

/*
 * Summary of the QRAG study after the December 2026 audit. The accuracy figures shown here earlier were withdrawn:
 * https://github.com/itsgeneric/Hybrid-Quantum-Classical-RAG/blob/qrag/WITHDRAWN.md
 * The full interactive write-up lives in ../../site (served at ragqrag.anirudhr.tech).
 */

const baselines = [
    { label: 'Dependency-parse selector', value: 71.9 },
    { label: 'Echo detector', value: 68.6 },
    { label: 'spaCy word overlap, question only', value: 47.5 },
    { label: 'spaCy word overlap, with the sentence', value: 29.7 },
    { label: 'bge-reranker-v2-m3 (never sees the sentence)', value: 20.3 },
];

const QuantumResearchPage: React.FC = () => (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-8 space-y-10">
        <section className="text-center space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs sm:text-sm font-bold">
                Manuscript in preparation
            </div>
            <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-slate-900 leading-tight">
                Resolving the Linearity Trap in Agentic RAG: A Hybrid Quantum Tensor Network for Syntactic Disambiguation (working title)
            </h1>
            <p className="text-sm sm:text-base text-text-muted">
                Rajeshwari M R, Swetha M D, Madhura K, Arun Kumar G Hiremath, <strong>Anirudh R</strong>, Aman Fayazahmed Soudagar
            </p>
            <p className="text-sm text-text-muted">
                My role: implemented the quantum circuits, ran the experiments on IBM hardware, analysed the results and audited the pipeline.
            </p>
        </section>

        <section className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 space-y-4 text-[15px] text-slate-700 leading-relaxed">
            <h2 className="text-xl font-extrabold text-slate-900">The question</h2>
            <p>
                When a phrase could attach to either of two words, similarity scoring collapses the competing readings into nearly the
                same score. The study asked whether a circuit built from the sentence's grammar could pick the intended reading.
            </p>
            <h2 className="text-xl font-extrabold text-slate-900 pt-2">Method</h2>
            <ul className="list-disc pl-5 space-y-2">
                <li>DisCoCat-style circuits encode words with parameterised R<sub>y</sub> rotations and link dependency pairs with CZ gates.</li>
                <li>IBM Heron r2, 156 qubits (ibm_fez), through Qiskit Runtime; parameters set per sentence with COBYLA.</li>
                <li>TREX readout mitigation, and zero-noise extrapolation by gate folding.</li>
            </ul>
            <div className="grid sm:grid-cols-2 gap-4 pt-2">
                <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 overflow-x-auto">
                    <BlockMath math="R_y(\theta) = \begin{bmatrix} \cos\frac{\theta}{2} & -\sin\frac{\theta}{2} \\ \sin\frac{\theta}{2} & \cos\frac{\theta}{2} \end{bmatrix}" />
                </div>
                <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 overflow-x-auto">
                    <BlockMath math="CZ = \text{diag}(1, 1, 1, -1)" />
                </div>
            </div>
        </section>

        <section className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 space-y-4 text-[15px] text-slate-700 leading-relaxed">
            <h2 className="text-xl font-extrabold text-slate-900">What the audit found</h2>
            <p>
                The CZ gates come right before a measurement in the Z basis. CZ is diagonal in that basis, so it changes only phases and
                could not affect the result. Removing the gates on the hardware left all 150 outcomes unchanged. The model also never saw
                the two candidate readings. The accuracy figures were therefore withdrawn, and the question is still open.
            </p>
        </section>

        <section className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 space-y-5">
            <h2 className="text-xl font-extrabold text-slate-900">What was measured</h2>
            <ul className="list-disc pl-5 space-y-2 text-sm text-slate-700">
                <li>TREX raised the mean absolute Z expectation value from 0.961 to 0.987 over 150 circuits.</li>
                <li>With noise folded to 1x, 3x and 5x it was 0.959, 0.941 and 0.925, extrapolating to 0.967 at zero noise.</li>
                <li>Five circuits sent as one job shared a single queue wait: 26.6 s per circuit, run one after another.</li>
            </ul>
            <p className="text-sm text-text-muted">
                Classical baselines re-run on the unedited set of 1,200 synthetic queries: how often each picked the labelled answer.
            </p>
            <div className="space-y-3">
                {baselines.map((r) => (
                    <div key={r.label} className="grid grid-cols-[minmax(0,1fr)_2fr] gap-3 items-center text-sm">
                        <span className="text-slate-700">{r.label}</span>
                        <div className="flex items-center gap-2">
                            <div className="bg-slate-400 h-5 rounded-r" style={{ width: `${r.value * 0.8}%` }} />
                            <span className="font-bold tabular-nums">{r.value.toFixed(1)}%</span>
                        </div>
                    </div>
                ))}
            </div>
        </section>

        <section className="bg-slate-50 rounded-2xl p-6 sm:p-8 border border-slate-200 text-[15px] text-slate-700 space-y-2">
            <h2 className="text-xl font-extrabold text-slate-900">What a real test needs</h2>
            <p>
                A rotation layer after the CZ gates, a model that sees both readings, and a held-out test set.
            </p>
        </section>

        <p className="text-center text-sm text-text-muted">
            The full interactive write-up is at <a className="text-primary font-semibold" href="https://ragqrag.anirudhr.tech/#quantum">ragqrag.anirudhr.tech</a>.
        </p>
    </div>
);

export default QuantumResearchPage;
