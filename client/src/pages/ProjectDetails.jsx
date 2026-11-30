import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Plus, BookOpen, ListPlus } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import Navbar from '../components/Navbar';
import AddConceptModal from '../components/AddConceptModal';
import BulkAddConceptModal from '../components/BulkAddConceptModal';
import ConfirmationModal from '../components/ConfirmationModal';
import PendingConceptList from '../components/PendingConceptList';
import SpinSelector from '../components/SpinSelector';
import CurrentlyLearningCard from '../components/CurrentlyLearningCard';
import CompletedConceptList from '../components/CompletedConceptList';
import { api } from '../services/api';

export default function ProjectDetails() {
  const { id } = useParams(); const [project, setProject] = useState(null); const [concepts, setConcepts] = useState([]); const [loading, setLoading] = useState(true); const [error, setError] = useState(''); const [addOpen, setAddOpen] = useState(false); const [bulkAddOpen, setBulkAddOpen] = useState(false); const [removing, setRemoving] = useState(null); const [removingBusy, setRemovingBusy] = useState(false); const [completing, setCompleting] = useState(false); const [notice, setNotice] = useState('');
  const load = useCallback(async () => { setLoading(true); setError(''); try { const [projectData, conceptData] = await Promise.all([api.project(id), api.concepts(id)]); setProject(projectData.project); setConcepts(conceptData.concepts); } catch (err) { setError(err.message); } finally { setLoading(false); } }, [id]);
  useEffect(() => { load(); }, [load]);
  const pending = useMemo(() => concepts.filter((concept) => concept.status === 'PENDING'), [concepts]); const learning = useMemo(() => concepts.find((concept) => concept.status === 'LEARNING'), [concepts]); const completed = useMemo(() => concepts.filter((concept) => concept.status === 'COMPLETED'), [concepts]);
  const addConcept = async (form) => { const { concept } = await api.createConcept(id, form); setConcepts((all) => [...all, concept]); setNotice('Concept added to pending.'); };
  const addConcepts = async ({ concepts: names, duplicateCount, invalidCount }) => {
    const result = await api.bulkCreateConcepts(id, { concepts: names });
    setConcepts((all) => [...all, ...result.concepts]);
    setError('');
    const skipped = duplicateCount + invalidCount + result.skipped;
    setNotice(`Added ${result.added} ${result.added === 1 ? 'concept' : 'concepts'}${skipped ? `; skipped ${skipped} duplicate or invalid ${skipped === 1 ? 'line' : 'lines'}` : ''}.`);
  };
  const spin = async () => { const { concept } = await api.spin(id); setConcepts((all) => all.map((item) => item.id === concept.id ? concept : item)); setNotice(`Selected “${concept.name}”.`); return concept; };
  const complete = async (concept) => { setCompleting(true); try { const { concept: updated } = await api.complete(concept.id); setConcepts((all) => all.map((item) => item.id === updated.id ? updated : item)); setNotice(`“${updated.name}” moved to completed history.`); } catch (err) { setError(err.message); } finally { setCompleting(false); } };
  const remove = async () => { setRemovingBusy(true); try { await api.deleteConcept(removing.id); setConcepts((all) => all.filter((item) => item.id !== removing.id)); setRemoving(null); setNotice('Pending concept removed.'); } catch (err) { setError(err.message); } finally { setRemovingBusy(false); } };
  if (loading) return <><Navbar/><main className="mx-auto max-w-7xl px-4 py-10 sm:px-6"><div className="h-10 w-48 animate-pulse rounded bg-slate-200"/><div className="mt-8 grid gap-5 lg:grid-cols-3"><div className="h-72 animate-pulse rounded-2xl bg-slate-200"/><div className="h-72 animate-pulse rounded-2xl bg-slate-200"/></div></main></>;
  if (error && !project) return <><Navbar/><main className="mx-auto max-w-2xl px-4 py-20 text-center"><BookOpen className="mx-auto text-slate-300" size={40}/><h1 className="mt-4 font-display text-2xl font-bold text-ink">We couldn’t open this project</h1><p className="mt-2 text-slate-500">{error}</p><Link className="btn-primary mt-6" to="/dashboard">Back to dashboard</Link></main></>;
  return <><Navbar/><main className="mx-auto max-w-7xl px-4 py-8 sm:px-6"><Link to="/dashboard" className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-ink"><ArrowLeft size={17}/> Back to dashboard</Link><div className="mt-6 flex flex-col justify-between gap-4 border-b border-slate-200 pb-7 sm:flex-row sm:items-end"><div><h1 className="font-display text-3xl font-bold text-ink sm:text-4xl">{project.name}</h1><p className="mt-2 max-w-2xl text-slate-500">{project.description || 'A focused space for your learning goals.'}</p></div><div className="flex flex-wrap gap-2"><button className="btn-ghost" onClick={() => setBulkAddOpen(true)}><ListPlus size={18}/> Bulk add</button><button className="btn-primary" onClick={() => setAddOpen(true)}><Plus size={18}/> Add concept</button></div></div>{(error || notice) && <div className={`mt-5 rounded-xl px-4 py-3 text-sm ${error ? 'bg-rose-50 text-rose-700' : 'bg-emerald-50 text-emerald-700'}`}>{error || notice}</div>}<div className="mt-7 grid gap-5 lg:grid-cols-3"><div className="lg:col-span-2"><PendingConceptList concepts={pending} onRemove={setRemoving}/></div><div className="space-y-5"><SpinSelector pending={pending} hasActive={Boolean(learning)} onSpin={spin}/><CurrentlyLearningCard concept={learning} onComplete={complete} busy={completing}/></div></div><div className="mt-5"><CompletedConceptList concepts={completed}/></div></main><AddConceptModal open={addOpen} onClose={() => setAddOpen(false)} onSave={addConcept}/><BulkAddConceptModal open={bulkAddOpen} onClose={() => setBulkAddOpen(false)} onSave={addConcepts} existingConcepts={concepts}/><ConfirmationModal open={Boolean(removing)} onClose={() => setRemoving(null)} onConfirm={remove} busy={removingBusy} title="Remove this concept?" description={`“${removing?.name || ''}” will be removed from pending concepts. Learning and completed concepts can’t be removed here.`}/></>;
}
