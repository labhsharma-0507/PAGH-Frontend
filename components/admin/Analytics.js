import { api, money, dt, base, getToken } from '../../lib/api';
import { Card, Btn, Table, Err, Spinner, useLoad } from '../ui';

export default function Analytics() {
  const a = useLoad(() => api('/admin/analytics'));
  const rep = useLoad(() => api('/admin/reports'));

  if (a.busy) return <Spinner />;
  const d = a.d;
  if (!d) return <Err e={a.e} />;
  const r = rep.d;

  const csv = async () => {
    const res = await fetch(base() + '/admin/analytics?format=csv', {
      headers: { Authorization: 'Bearer ' + getToken() },
      credentials: 'include',
    });
    const u = URL.createObjectURL(await res.blob());
    Object.assign(document.createElement('a'), { href: u, download: 'analytics.csv' }).click();
  };

  const K = ({ k, v }) => <div className="kpi"><b>{v ?? '—'}</b><span>{k}</span></div>;
  const f = d.funnel;

  return (
    <>
      <div className="row between">
        <h2>Admin Dashboard Reports</h2>
        <Btn kind="ghost" onClick={csv}>Export CSV</Btn>
      </div>

      {/* System Uptime & Error Monitoring */}
      {r && (
        <Card title="Error & Uptime Monitoring">
          <div className="grid g4">
            <K k="DB Status" v={r.uptime?.dbConnected ? 'Online' : 'Offline'} />
            <K k="Server Uptime (sec)" v={r.uptime?.uptimeSec} />
            <K k="Memory (MB)" v={r.uptime?.memoryMb} />
            <K k="Errors (14d)" v={r.errors?.count14d} />
          </div>
          {r.errors?.recent?.length > 0 && (
            <div style={{ marginTop: 14 }}>
              <Table
                rows={r.errors.recent.map((e, i) => ({ id: e._id || i, ...e }))}
                cols={[
                  { h: 'Type', f: (x) => x.type },
                  { h: 'Path', f: (x) => x.path },
                  { h: 'Message', f: (x) => x.label },
                  { h: 'Time', f: (x) => dt(x.createdAt) },
                ]}
              />
            </div>
          )}
        </Card>
      )}

      {/* Website Traffic & Conversion Tracking */}
      {r && (
        <Card title="Website Traffic & Conversion Tracking (14d)">
          <div className="grid g3">
            <K k="Page Views (14d)" v={r.traffic?.totalViews} />
            <K k="Registrations (14d)" v={r.traffic?.totalSignups} />
            <K k="Conversions (14d)" v={r.traffic?.totalConversions} />
          </div>
          {r.traffic?.topPages?.length > 0 && (
            <div style={{ marginTop: 14 }}>
              <Table
                rows={r.traffic.topPages.map((p) => ({ id: p.path, ...p }))}
                cols={[
                  { h: 'Page Path', f: (x) => x.path },
                  { h: 'Views', f: (x) => x.views },
                ]}
              />
            </div>
          )}
        </Card>
      )}

      {/* Daily User Acquisition Reports */}
      {r && r.dailyAcquisition?.length > 0 && (
        <Card title="Daily User Acquisition Reports (Last 14 Days)">
          <Table
            rows={[...r.dailyAcquisition].reverse().map((day) => ({ id: day.date, ...day }))}
            cols={[
              { h: 'Date', f: (x) => x.date },
              { h: 'New Signups', f: (x) => x.signups },
              { h: 'Page Views', f: (x) => x.pageViews },
              { h: 'Orders', f: (x) => x.orders },
              { h: 'Conversions', f: (x) => x.conversions },
            ]}
          />
        </Card>
      )}

      {/* Customer Feedback Collection */}
      {r && (
        <Card title={`Customer Feedback (${r.feedback?.total || 0}) · Avg Rating: ${r.feedback?.avgRating ?? '—'}`}>
          {!r.feedback?.items?.length ? (
            <p className="mute small">No customer feedback submitted yet.</p>
          ) : (
            <Table
              rows={r.feedback.items.map((fb, i) => ({ id: fb._id || i, ...fb }))}
              cols={[
                { h: 'User', f: (x) => x.name || 'Guest' },
                { h: 'Rating', f: (x) => `${x.rating} ★` },
                { h: 'Topic', f: (x) => x.category },
                { h: 'Message', f: (x) => x.message },
                { h: 'Page', f: (x) => x.page },
              ]}
            />
          )}
        </Card>
      )}

      <Card title="Funnel">
        <div className="grid g4">
          <K k="Verdicts" v={f.verdicts} />
          <K k="Orders" v={f.orders} />
          <K k="Quotes sent" v={f.quotesSent} />
          <K k="Quotes approved" v={f.quotesApproved} />
          <K k="Delivered" v={f.delivered} />
        </div>
      </Card>

      <div className="grid g4">
        <K k="Quote approval %" v={d.quoteApprovalPct} />
        <K k="On-time % (hub)" v={d.slaHitRatePct} />
        <K k="Avg TAT (days)" v={d.avgTatDays} />
        <K k="Repeat customers %" v={d.repeatPct} />
        <K k="Claim rate %" v={d.claims.ratePct} />
        <K k="Claims paid" v={money(d.claims.paid)} />
        <K k="On-time credits" v={money(d.slaCredits)} />
        <K k="Payouts" v={money(d.payouts)} />
      </div>

      <Card title="Revenue mix">
        <div className="grid g3">
          <K k="Services (collected)" v={money(d.revenueMix.services)} />
          <K k="Shop" v={money(d.revenueMix.shop)} />
          <K k="Ads" v={money(d.revenueMix.ads)} />
        </div>
        <div className="alert info small">Gross margin estimate: <b>{money(d.grossMarginEstimate.amount)}</b>. {d.grossMarginEstimate.note}</div>
      </Card>

      <Card title="CSAT">
        <div className="grid g4">
          <K k="Quality" v={d.csat.quality} />
          <K k="Communication" v={d.csat.communication} />
          <K k="Delivery" v={d.csat.delivery} />
          <K k="Reviews" v={d.csat.reviews} />
        </div>
      </Card>

      <Card title="Cohorts (first order month → repeat within 90 days)">
        <Table
          rows={Object.entries(d.cohorts).map(([m, c]) => ({ id: m, m, ...c }))}
          cols={[
            { h: 'Month', f: (x) => x.m },
            { h: 'Customers', f: (x) => x.users },
            { h: 'Repeat ≤90d', f: (x) => `${x.repeat90} (${x.users ? Math.round((x.repeat90 * 100) / x.users) : 0}%)` },
          ]}
        />
      </Card>
    </>
  );
}
