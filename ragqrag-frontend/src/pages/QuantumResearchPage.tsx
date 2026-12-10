import React from 'react';
import 'katex/dist/katex.min.css';
import { BlockMath } from 'react-katex';

/*
 * Summary of the QRAG study, kept in line with the submitted manuscript.
 * The full interactive write-up lives in ../../site (served at ragqrag.tech).
 */

const results = [
    { label: 'QRAG on IBM hardware (with TREX)', value: 76.67, tone: 'bg-primary' },
    { label: 'spaCy dependency parse', value: 49.75, tone: 'bg-slate-400' },
    { label: 'BGE-Reranker-v2.5 (cross-encoder)', value: 44.67, tone: 'bg-slate-400' },
    { label: 'QRAG without CZ entanglement (ablation)', value: 38.2, tone: 'bg-error' },
];

const QuantumResearchPage: React.FC = () => (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-8 space-y-10">
        <section className="text-center space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs sm:text-sm font-bold">
                Submitted for journal publication
            </div>
            <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-slate-900 leading-tight">
                Resolving the Linearity Trap in Agentic RAG: A Hybrid Quantum Tensor Network for Syntactic Disambiguation
            </h1>
            <p className="text-sm sm:text-base text-text-muted">
                Rajeshwari M R, Swetha M D, Madhura K, Arun Kumar G Hiremath, <strong>Anirudh R</strong>, Aman Fayazahmed Soudagar
            </p>
            <p className="text-sm text-text-muted">
                My role: implemented the quantum circuits, ran the experiments on IBM hardware, analysed the results and devised the parallel circuit mapping.
            </p>
        </section>

        <section className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 space-y-4 text-[15px] text-slate-700 leading-relaxed">
            <h2 className="text-xl font-extrabold text-slate-900">The problem</h2>
            <p>
                When a phrase could attach to either of two words, commutative similarity scoring collapses the competing readings into
                nearly the same score, so a dense retriever cannot tell which one the user meant. The paper calls this the linearity trap.
            </p>
            <h2 className="text-xl font-extrabold text-slate-900 pt-2">Method</h2>
            <ul className="list-disc pl-5 space-y-2">
                <li>A part-of-speech-based controller routes only ambiguous queries to the quantum path; everything else stays classical.</li>
                <li>DisCoCat-style circuits encode words with parameterised R<sub>y</sub> rotations and entangle qubits along dependency pairs with CZ gates.</li>
                <li>IBM Heron r2, 156 qubits (ibm_fez), through Qiskit Runtime SamplerV2; COBYLA (up to 50 iterations), 1,824 shots.</li>
                <li>TREX readout mitigation; zero-noise extrapolation (ZNE) to estimate the ideal accuracy.</li>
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

        <section className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 space-y-5">
            <h2 className="text-xl font-extrabold text-slate-900">Results</h2>
            <p className="text-sm text-text-muted">Top-1 disambiguation accuracy on 1,200 synthetic ambiguous queries in six ambiguity classes.</p>
            <div className="space-y-3">
                {results.map((r) => (
                    <div key={r.label} className="grid grid-cols-[minmax(0,1fr)_2fr] gap-3 items-center text-sm">
                        <span className="text-slate-700">{r.label}</span>
                        <div className="flex items-center gap-2">
                            <div className={`${r.tone} h-5 rounded-r`} style={{ width: `${r.value * 0.8}%` }} />
                            <span className="font-bold tabular-nums">{r.value.toFixed(2)}%</span>
                        </div>
                    </div>
                ))}
            </div>
            <p className="text-sm text-slate-700">
                Raw hardware accuracy was 74.17%; TREX readout mitigation added 2.5 points, and ZNE estimates an ideal accuracy of 78.5%.
                With the CZ gates removed, accuracy falls to 38.2%, below both classical baselines.
            </p>
            <p className="text-sm text-slate-700">
                The circuits are small (3 to 6 qubits), so a disjoint sub-topology mapping runs up to 12 independent circuits on separate
                regions of the chip in parallel, bringing the amortised hardware time to 26.62 s per query.
            </p>
        </section>

        <section className="bg-slate-50 rounded-2xl p-6 sm:p-8 border border-slate-200 text-[15px] text-slate-700 space-y-2">
            <h2 className="text-xl font-extrabold text-slate-900">Limitations</h2>
            <p>
                The queries are synthetic, built to isolate six ambiguity classes, and the circuits model local dependencies only. Circuits
                this small can also be simulated classically; where that stops being tractable is an open question.
            </p>
        </section>

        <p className="text-center text-sm text-text-muted">
            The full interactive write-up is at <a className="text-primary font-semibold" href="https://ragqrag.tech/#quantum">ragqrag.tech</a>.
        </p>
    </div>
);

export default QuantumResearchPage;
