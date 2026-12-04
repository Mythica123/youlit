import { useEffect, useState } from 'react';
import { MessageSquareWarning, MapPin, AlertTriangle, FileText, MessageSquare, Info } from 'lucide-react';
import Button from '../components/Button';
import { createReport, getReports } from '../services/reportsService';

const categories = ['Poor street lighting', 'Harassment', 'Obstructed walkway', 'Other safety concern'];

export default function ReportsPage() {
	const [form, setForm] = useState({ category: '', location_name: '', description: '' });
	const [submitting, setSubmitting] = useState(false);
	const [submitError, setSubmitError] = useState('');
	const [submitNotice, setSubmitNotice] = useState('');
	const [reports, setReports] = useState([]);
	const [loadingReports, setLoadingReports] = useState(true);
	const [reportsError, setReportsError] = useState('');

	async function loadReports() {
		setLoadingReports(true);
		setReportsError('');
		try {
			const rows = await getReports();
			setReports(rows ?? []);
		} catch (e) {
			setReportsError(e.message || 'Unable to load reports.');
		} finally {
			setLoadingReports(false);
		}
	}

	useEffect(() => {
		loadReports();
	}, []);

	function onChange(key, value) {
		setForm(prev => ({ ...prev, [key]: value }));
		setSubmitError('');
		setSubmitNotice('');
	}

	async function onSubmit(e) {
		e.preventDefault();
		setSubmitError('');
		setSubmitNotice('');

		const category = form.category.trim();
		const location_name = form.location_name.trim();
		const description = form.description.trim();

		if (!category || !location_name || !description) {
			setSubmitError('Please complete category, location, and description.');
			return;
		}

		setSubmitting(true);
		try {
			await createReport({ category, location_name, description });
			setForm({ category: '', location_name: '', description: '' });
			setSubmitNotice('Report submitted successfully.');
			await loadReports();
		} catch (e) {
			setSubmitError(e.message || 'Unable to submit report.');
		} finally {
			setSubmitting(false);
		}
	}

	return <div className="page"><div className="page-heading"><div className="eyebrow"><MessageSquareWarning size={16}/> COMMUNITY SAFETY</div><h1>Community Reports</h1><p>Share safety-related concerns and help build a more informed community.</p></div><div className="reports-layout"><section className="card"><div className="card-heading"><div className="section-icon"><AlertTriangle size={22}/></div><div><h2>Submit a report</h2><p>Tell us about a safety-related concern.</p></div></div>
<form onSubmit={onSubmit}><fieldset disabled={submitting} className="form-stack"><div className="form-field"><label htmlFor="report-type">Report category</label><select id="report-type" className="form-control" value={form.category} onChange={e => onChange('category', e.target.value)}><option value="">Select a category</option>{categories.map(category => <option key={category} value={category}>{category}</option>)}</select></div><div className="form-field"><label htmlFor="report-location">Location</label><div className="input-wrapper"><MapPin size={18}/><input id="report-location" value={form.location_name} onChange={e => onChange('location_name', e.target.value)} placeholder="Enter a location"/></div></div><div className="form-field"><label htmlFor="report-description">Description</label><textarea id="report-description" className="form-control" rows={5} value={form.description} onChange={e => onChange('description', e.target.value)} placeholder="Describe the concern..."/></div>{submitError ? <p role="alert" className="text-sm text-red-700">{submitError}</p> : null}{submitNotice ? <p role="status" className="text-sm text-[#167555]">{submitNotice}</p> : null}<Button type="submit" disabled={submitting} className="full-width"><FileText size={17}/>{submitting ? 'Submitting...' : 'Submit Report'}</Button></fieldset></form><div className="info-note"><Info size={17}/><p>Community reports are not emergency alerts. If you are in immediate danger, contact emergency services.</p></div></section><section className="card"><div className="card-heading"><div className="section-icon"><MessageSquare size={22}/></div><div><h2>Recent reports</h2><p>Safety-related concerns from the community.</p></div></div>
{loadingReports ? <div className="empty-state"><div className="empty-state-icon"><MessageSquareWarning size={32} strokeWidth={1.5}/></div><h3>Loading community reports...</h3><p>Please wait while we fetch submitted concerns.</p></div> : null}{reportsError ? <p role="alert" className="text-sm text-red-700">{reportsError}</p> : null}{!loadingReports && !reportsError && reports.length === 0 ? <div className="empty-state"><div className="empty-state-icon"><MessageSquareWarning size={32} strokeWidth={1.5}/></div><h3>Community reports will appear here</h3><p>Once reporting is connected, you will be able to view submitted concerns.</p></div> : null}{!loadingReports && !reportsError && reports.length > 0 ? <div className="space-y-3">{reports.map(report => <article key={report.id} className="rounded-xl border border-[#E8E3EF] bg-white p-4"><h3>{report.category}</h3><p className="mt-1 text-sm text-slate-600">{report.location_name}</p><p className="mt-3 text-sm">{report.description}</p></article>)}</div> : null}<div className="info-note"><Info size={17}/><p>Community reports do not influence route recommendations in this prototype.</p></div></section></div></div>;
}
