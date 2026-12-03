import type { Row, TableConfig } from '../table-demo';
import { day, random, today } from './shared';

// Clinic referrals, like the queue at wawa
export default function referrals(): TableConfig {
  const r = random(7);
  const first = ['Lauren', 'Carolyn', 'Audrey', 'Janet', 'Amber', 'Victoria', 'Karen', 'Betty', 'Erin', 'Grace', 'Zoe', 'Paisley', 'Brittany', 'Bella', 'Frances', 'Monica', 'Mia', 'Diana', 'Riley', 'Hannah', 'Layla', 'Sarah', 'Ella', 'Maya'];
  const last = ['King', 'Tanaka', 'Davis', 'Patel', 'Lopez', 'Brown', 'Henderson', 'Evans', 'Ross', 'Parker', 'Campbell', 'Thomas', 'Jones', 'Powell', 'Reed', 'Gonzalez', 'Mitchell', 'Rogers', 'Cox', 'Perez'];
  const doctors = ['Dr Kim', 'Dr Morrison', 'Dr Patel', 'Dr Thompson', 'Dr Rodriguez', 'Dr Chen'];
  const practices = ['Oak Street Medical', 'Suburban Family Practice', 'Midtown Family Medicine', 'Beaches Health Team', 'Riverside Clinic'];
  const assignees = ['Unassigned', 'Team Alpha', 'Team Beta', 'Sam Jordan', 'Alex Morgan'];
  const rows: Row[] = Array.from({ length: 64 }, (_, i) => {
    const assigned = r.next() < 0.55 ? 'Unassigned' : r.pick(assignees.slice(1));
    const status = assigned === 'Unassigned' ? (r.next() < 0.6 ? 'Unassigned' : 'Unprocessed') : r.pick(['In progress', 'Awaiting reply', 'Booked']);
    const u = r.next();
    return {
      id: i + 1,
      name: `${r.pick(first)} ${r.pick(last)}`,
      urgency: u < 0.12 ? 'Critical' : u < 0.32 ? 'High' : 'Standard',
      received: today - Math.floor(i / 2.2) * day,
      doctor: r.pick(doctors),
      practice: r.pick(practices),
      assigned,
      status,
    };
  });

  return {
    noun: ['referral', 'referrals'],
    title: 'name',
    avatar: 'circle',
    layout: 'rows',
    rows,
    columns: [
      { key: 'name', label: 'Patient' },
      { key: 'urgency', label: 'Urgency', type: 'badge' },
      { key: 'received', label: 'Received', type: 'date' },
      { key: 'status', label: 'Status', type: 'badge' },
      { key: 'practice', label: 'Referring practice' },
      { key: 'doctor', label: 'Doctor' },
      { key: 'assigned', label: 'Assigned to', empty: 'Unassigned' },
    ],
    filters: [
      { key: 'status', label: 'Status', options: ['Unassigned', 'Unprocessed', 'In progress', 'Awaiting reply', 'Booked'], dots: true },
      { key: 'urgency', label: 'Urgency', options: ['Critical', 'High', 'Standard'], dots: true },
      { key: 'practice', label: 'Referring practice', options: practices },
      { key: 'assigned', label: 'Assigned to', options: assignees },
    ],
    date: { key: 'received', label: 'Received', today, earliest: today - 40 * day },
    tone: {
      Unassigned: 'blue', Unprocessed: 'grey', 'In progress': 'yellow', 'Awaiting reply': 'orange', Booked: 'green',
      Critical: 'red', High: 'orange', Standard: 'grey',
    },
    rank: { urgency: { Critical: 0, High: 1, Standard: 2 } },
    search: ['name', 'practice', 'doctor', 'assigned'],
    sort: { key: 'received', dir: -1 },
    views: [{ name: 'Urgent', filters: { urgency: ['Critical', 'High'] } }],
    card: {
      sub: (x) => `${x.practice} · ${x.doctor}`,
      badges: (x) => [String(x.status), ...(x.urgency !== 'Standard' ? [String(x.urgency)] : [])],
    },
    actions: [
      {
        id: 'assign', label: 'Assign', icon: 'person', options: assignees,
        apply: (picked, who) => picked.forEach((x) => {
          x.assigned = who!;
          if (who === 'Unassigned') x.status = 'Unassigned';
          else if (x.status === 'Unassigned' || x.status === 'Unprocessed') x.status = 'In progress';
        }),
        done: (who) => (who === 'Unassigned' ? 'unassigned' : `assigned to ${who}`),
      },
      {
        id: 'booked', label: 'Mark booked', icon: 'done',
        apply: (picked) => picked.forEach((x) => (x.status = 'Booked')),
        done: () => 'marked as booked',
        disabled: (x) => x.status === 'Booked',
      },
      { id: 'archive', label: 'Archive', icon: 'archive', removes: true, done: () => 'archived' },
    ],
  };
}
