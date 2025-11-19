import { format, parse, startOfMonth, endOfMonth, isSameMonth, isSameDay, getMonth } from 'date-fns';

export interface ClientRow {
    uuid: string;
    name: string;
    phone: string;
    service: string;
    date: string; // YYYY-MM-DD
    amount: number;
    notes?: string;
}

export interface ExpenseRow {
    uuid: string;
    date: string; // YYYY-MM-DD
    category: string;
    description: string;
    amount: number;
}

export interface ServiceRow {
    uuid: string;
    serviceName: string;
    description: string;
    price: number;
}

export interface AppointmentRow {
    uuid: string;
    clientUuid: string;
    clientName: string;
    serviceUuid: string;
    serviceName: string;
    date: string; // YYYY-MM-DD
    time: string;
    status: 'Pending' | 'Completed' | 'Cancelled';
}

export interface FeedbackRow {
    uuid: string;
    clientName: string;
    phone: string;
    serviceName: string;
    rating: number;
    comments: string;
    date: string;
}

export const parseCurrency = (val: any) => {
    if (typeof val === 'number') return val;
    if (!val) return 0;
    return parseFloat(val.toString().replace(/[^0-9.-]+/g, '')) || 0;
};

export const computeDashboardStats = (clients: ClientRow[], expenses: ExpenseRow[], feedback: FeedbackRow[]) => {
    const today = new Date();
    const currentMonth = getMonth(today);

    // Today's stats
    const todayClients = clients.filter(c => isSameDay(new Date(c.date), today));
    const todayExpenses = expenses.filter(e => isSameDay(new Date(e.date), today));

    const todayIncome = todayClients.reduce((sum, c) => sum + c.amount, 0);
    const todayExpenseTotal = todayExpenses.reduce((sum, e) => sum + e.amount, 0);
    const todayNet = todayIncome - todayExpenseTotal;

    // Monthly stats for graph (last 6 months or current year)
    const monthlyStats = Array.from({ length: 12 }, (_, i) => ({
        month: format(new Date(today.getFullYear(), i, 1), 'MMM'),
        income: 0,
        expense: 0,
        net: 0,
        index: i
    }));

    clients.forEach(c => {
        const d = new Date(c.date);
        if (d.getFullYear() === today.getFullYear()) {
            const m = getMonth(d);
            monthlyStats[m].income += c.amount;
        }
    });

    expenses.forEach(e => {
        const d = new Date(e.date);
        if (d.getFullYear() === today.getFullYear()) {
            const m = getMonth(d);
            monthlyStats[m].expense += e.amount;
        }
    });

    monthlyStats.forEach(m => {
        m.net = m.income - m.expense;
    });

    // Most booked services
    const serviceCounts: Record<string, number> = {};
    clients.forEach(c => {
        serviceCounts[c.service] = (serviceCounts[c.service] || 0) + 1;
    });
    const mostBooked = Object.entries(serviceCounts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map(([name, count]) => ({ name, count }));

    // Average rating
    const avgRating = feedback.length > 0
        ? feedback.reduce((sum, f) => sum + f.rating, 0) / feedback.length
        : 0;

    return {
        todayIncome,
        todayExpenseTotal,
        todayNet,
        monthlyStats,
        mostBooked,
        avgRating
    };
};
