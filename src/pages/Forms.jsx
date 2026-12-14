import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useStudio } from '../context/StudioContext';
import useDebounce from '../hooks/useDebounce';
import Modal from '../components/Modal';

const questionTypes = [
  ['short', 'Short answer'], ['paragraph', 'Long answer'], ['email', 'Email'],
  ['choice', 'Multiple choice'], ['checkbox', 'Checkboxes']
];
const makeQuestion = () => ({ id: `q-${Date.now()}-${Math.random().toString(36).slice(2,6)}`, label: 'Untitled question', type: 'short', required: false, options: 'Option 1, Option 2' });
const formTemplates = {
  Feedback: [{ label: 'Your name', type: 'short', required: true }, { label: 'Email address', type: 'email', required: true }, { label: 'How was your experience?', type: 'choice', required: true, options: 'Excellent, Good, Average, Needs improvement' }, { label: 'What can we improve?', type: 'paragraph', required: false }],
  'Event registration': [{ label: 'Full name', type: 'short', required: true }, { label: 'Email address', type: 'email', required: true }, { label: 'Which session will you attend?', type: 'choice', required: true, options: 'Morning, Afternoon, Evening' }],
  'Resume review': [{ label: 'Your name', type: 'short', required: true }, { label: 'Email address', type: 'email', required: true }, { label: 'What role are you applying for?', type: 'short', required: true }, { label: 'Share your resume feedback', type: 'paragraph', required: true }],
  'Portfolio review': [{ label: 'Your name', type: 'short', required: true }, { label: 'Portfolio URL', type: 'short', required: true }, { label: 'Which project stood out?', type: 'short', required: false }, { label: 'Your suggestions', type: 'paragraph', required: true }],
  'Client inquiry': [{ label: 'Name', type: 'short', required: true }, { label: 'Work email', type: 'email', required: true }, { label: 'What do you need help with?', type: 'paragraph', required: true }]
};

export default function Forms() {
  const { forms, setForms, responses, setResponses, notify } = useStudio();
  const [title, setTitle] = useState('Portfolio feedback');
  const [type, setType] = useState('Feedback');
  const [questions, setQuestions] = useState(formTemplates.Feedback.map((q, i) => ({ ...q, id: `q-${i}-${Date.now()}` })));
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 250);
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);
  const [pendingDelete, setPendingDelete] = useState(null);
  const pageSize = 4;
  const filteredForms = forms.filter(form => `${form.title} ${form.type}`.toLowerCase().includes(debouncedSearch.toLowerCase())).sort((a,b) => sort === 'oldest' ? a.id-b.id : b.id-a.id);
  const visibleForms = filteredForms.slice((page-1)*pageSize, page*pageSize);
  const create = () => {
    if (!title.trim() || questions.some(q => !q.label.trim())) return notify('Add a form title and a label for each question.');
    const form = { id: Date.now(), title: title.trim(), type, questions, created: new Date().toLocaleDateString(), published: true };
    setForms(list => [form, ...list]); notify('Your form has been created. Preview it or open it to respond.');
  };
  const updateQuestion = (id, key, value) => setQuestions(list => list.map(q => q.id === id ? { ...q, [key]: value } : q));
  const removeQuestion = id => setQuestions(list => list.filter(q => q.id !== id));
  const formResponses = formId => responses.filter(response => response.formId === formId);
  const removeForm = form => { setForms(list => list.filter(item => item.id !== form.id)); setResponses(list => list.filter(response => response.formId !== form.id)); setPendingDelete(null); notify('Form and its responses deleted'); };
  const copyLink = async form => { const url = `${window.location.origin}/form/${form.id}`; try { await navigator.clipboard.writeText(url); notify('Form link copied'); } catch { notify(url); } };

  return <div className="page-stack">
    <div className="intro-row"><div><span className="eyebrow">FORM STUDIO</span><h1>Make space for <em>good feedback.</em></h1><p className="muted">Build forms, preview the responder view, and collect answers.</p></div><div className="response-count"><strong>{responses.length}</strong><span>Total responses</span></div></div>
    <div className="forms-layout">
      <section className="panel form-create"><div className="panel-heading"><div><h3>Form builder</h3><p>Add the questions you want people to answer.</p></div><span className="panel-symbol">▣</span></div>
        <label>Form title<input value={title} onChange={e=>setTitle(e.target.value)} placeholder="e.g. Workshop feedback"/></label>
        <label>Form category<select value={type} onChange={e=>{setType(e.target.value);setQuestions(formTemplates[e.target.value].map((q,i)=>({...q,id:`q-${i}-${Date.now()}`})));}}>{Object.keys(formTemplates).map(option=><option key={option}>{option}</option>)}</select></label><p className="muted form-template-hint">Selecting a category loads a ready-made question template. You can edit or remove any question.</p>
        {questions.map((question, index) => <div className="form-question-editor" key={question.id}>
          <div className="form-question-head"><span>QUESTION {String(index+1).padStart(2,'0')}</span><button type="button" onClick={()=>removeQuestion(question.id)} aria-label={`Remove question ${index+1}`}>×</button></div>
          <label>Question<input value={question.label} onChange={e=>updateQuestion(question.id,'label',e.target.value)} placeholder="Write a question"/></label>
          <div className="question-controls"><label>Answer type<select value={question.type} onChange={e=>updateQuestion(question.id,'type',e.target.value)}>{questionTypes.map(([value,label])=><option value={value} key={value}>{label}</option>)}</select></label><label className="question-required"><input type="checkbox" checked={question.required} onChange={e=>updateQuestion(question.id,'required',e.target.checked)}/> Required</label></div>
          {['choice','checkbox'].includes(question.type) && <label>Options (separate with commas)<input value={question.options||''} onChange={e=>updateQuestion(question.id,'options',e.target.value)} placeholder="Option 1, Option 2"/></label>}
        </div>)}
        <button type="button" className="button button-outline full-button" onClick={()=>setQuestions(list=>[...list,makeQuestion()])}>＋ Add question</button>
        <button type="button" className="button button-primary full-button" onClick={create}>Create form</button>
      </section>
      <section className="panel form-list"><div className="panel-heading"><div><h3>Your forms</h3><p>Preview a form or open its response page.</p></div><span className="count-badge">{forms.length}</span></div>
        {forms.length>0&&<div className="form-tools"><input aria-label="Search forms" placeholder="Search your forms…" value={search} onChange={e=>{setSearch(e.target.value);setPage(1);}}/><select aria-label="Sort forms" value={sort} onChange={e=>setSort(e.target.value)}><option value="newest">Newest first</option><option value="oldest">Oldest first</option></select></div>}{forms.length===0?<div className="empty-state"><div>▣</div><h3>Your forms will live here.</h3><p>Create your first form to start collecting responses.</p></div>:visibleForms.map(form=><article className="form-item form-item-column" key={form.id}><div className="form-item-row"><div className="form-item-icon">▤</div><div className="form-item-info"><strong>{form.title}</strong><small>{form.type} · {form.questions?.length || 1} questions · Created {form.created}</small></div><span className="live-dot">Live</span></div><div className="form-item-actions"><Link className="button button-outline small-button" to={`/form/${form.id}?preview=1`}>Preview</Link><Link className="button button-primary small-button" to={`/form/${form.id}`}>Open to respond</Link><button className="button button-outline small-button" onClick={()=>copyLink(form)}>Copy link</button><button className="button button-outline small-button delete-form-button" onClick={()=>setPendingDelete(form)}>Delete</button><span className="form-response-total">{formResponses(form.id).length} responses</span></div></article>)}
        {filteredForms.length===0&&forms.length>0&&<p className="muted">No forms match your search.</p>}
        {filteredForms.length>pageSize&&<div className="pagination-controls"><button className="button button-outline small-button" disabled={page===1} onClick={()=>setPage(p=>p-1)}>Previous</button><span>Page {page} of {Math.ceil(filteredForms.length/pageSize)}</span><button className="button button-outline small-button" disabled={page>=Math.ceil(filteredForms.length/pageSize)} onClick={()=>setPage(p=>p+1)}>Next</button></div>}
        {responses.length>0&&<div className="response-list"><div className="panel-heading"><div><h3>Recent responses</h3><p>Submitted answers from your forms.</p></div></div>{responses.map(response=><article className="response-item" key={response.id}><div className="avatar small">{(response.respondent||'R')[0].toUpperCase()}</div><div><strong>{response.formTitle}</strong><p>{Object.values(response.answers||{}).filter(Boolean).slice(0,2).join(' · ')||'Response submitted'}</p></div><Link className="text-button" to={`/form/${response.formId}?preview=1`}>View form</Link></article>)}</div>}
      </section>
    </div>
    {pendingDelete && <Modal title="Delete this form?" onClose={() => setPendingDelete(null)} actions={<><button className="button button-outline" onClick={() => setPendingDelete(null)}>Cancel</button><button className="button button-primary delete-form-button" onClick={() => removeForm(pendingDelete)}>Delete form</button></>}><p className="muted">Delete "{pendingDelete.title}" and all of its saved responses? This action cannot be undone.</p></Modal>}
  </div>;
}
