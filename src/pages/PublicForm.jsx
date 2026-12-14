import React from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useStudio } from '../context/StudioContext';

export default function PublicForm() {
  const { formId } = useParams();
  const [search] = useSearchParams();
  const navigate = useNavigate();
  const { forms, setResponses, notify } = useStudio();
  const form = forms.find(item => String(item.id) === String(formId));
  const preview = search.get('preview') === '1';
  const goBack = () => { if (window.history.state?.idx > 0) navigate(-1); else navigate(preview ? '/forms' : '/login'); };
  if (!form) return <main className="public-form-screen"><section className="public-form-card"><h1>Form not found</h1><p>This form may have been removed or the link may be incorrect.</p><Link to="/forms">Back to forms</Link></section></main>;
  const questions = form.questions?.length ? form.questions : [{ id: 'question', label: form.question || 'Your response', type: 'paragraph', required: true }];
  const submit = event => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const answers = Object.fromEntries(questions.map(question => {
      const answer = question.type === 'checkbox' ? [...formData.entries()].filter(([key]) => key.startsWith(`${question.id}-`)).map(([,value]) => value).join(', ') : formData.get(String(question.id));
      return [question.id, answer || ''];
    }));
    setResponses(current => [{ id: Date.now(), formId: form.id, formTitle: form.title, respondent: answers[questions[0].id] || 'Visitor', answers, submittedAt: new Date().toLocaleString() }, ...current]);
    event.currentTarget.reset(); notify('Your response was submitted successfully.');
  };
  return <main className="public-form-screen"><div className="public-form-brand"><button type="button" className="public-form-back" onClick={goBack}>← Back</button><Link className="brand" to="/login"><span className="brand-mark">D</span> devstudio<span className="brand-dot">.</span></Link><span>{preview ? 'Preview' : 'Form'}</span></div><form className="public-form-card" onSubmit={submit}><div className="public-form-accent"/><div className="public-form-heading"><span className="eyebrow">{form.type || 'FORM'}</span><h1>{form.title}</h1>{form.description && <p>{form.description}</p>}<small>* Required</small></div>{questions.map((question,index)=><div className="public-form-question" key={question.id}><label htmlFor={`answer-${question.id}`}>{question.label || `Question ${index+1}`}{question.required && <b> *</b>}</label>{['email','short'].includes(question.type) && <input id={`answer-${question.id}`} name={String(question.id)} type={question.type==='email'?'email':'text'} placeholder="Your answer" required={question.required}/ >}{question.type==='paragraph'&&<textarea id={`answer-${question.id}`} name={String(question.id)} rows="3" placeholder="Your answer" required={question.required}/>}{['choice','checkbox'].includes(question.type)&&<div className="public-form-options">{(question.options||'Option 1, Option 2').split(',').map((option,i)=><label key={i}><input type={question.type==='choice'?'radio':'checkbox'} name={question.type==='choice'?String(question.id):`${question.id}-${i}`} value={option.trim()} required={question.required&&question.type==='choice'}/> {option.trim()}</label>)}</div>}</div>)}<div className="public-form-actions"><button type="submit" className="button button-primary">Submit response</button><button type="reset" className="text-button">Clear form</button></div>{preview&&<p className="preview-banner">Preview mode · Submitting here saves a local sample response.</p>}</form><p className="public-form-disclaimer">Never submit passwords through forms. · Made with DevStudio</p></main>;
}
