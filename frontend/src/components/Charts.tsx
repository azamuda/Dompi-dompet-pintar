import {
  ArcElement, BarElement, CategoryScale, Chart as ChartJS, Legend, LinearScale, Tooltip,
  type ChartOptions,
} from 'chart.js'
import { Bar, Doughnut } from 'react-chartjs-2'
import { categoryMeta, compactRupiah, rupiah } from '../lib/finance'

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend)
ChartJS.defaults.font.family = '"Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif'
ChartJS.defaults.color = '#475569'

const tooltipStyle = {
  backgroundColor: '#ffffff',
  titleColor: '#1e293b',
  bodyColor: '#1e293b',
  borderColor: '#000000',
  borderWidth: 2,
  padding: 10,
  cornerRadius: 12,
  titleFont: { weight: 'bold' as const },
  bodyFont: { weight: 'bold' as const },
  displayColors: true,
  boxPadding: 4,
}

export function CashflowChart({ data }: { data: Array<{ label: string; income: number; expense: number }> }) {
  const options: ChartOptions<'bar'> = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: 'index', intersect: false },
    plugins: {
      legend: { display: false },
      tooltip: { ...tooltipStyle, callbacks: { label: context => ` ${context.dataset.label}: ${rupiah(Number(context.raw))}` } },
    },
    scales: {
      x: { grid: { display: false }, border: { color: '#000', width: 2 }, ticks: { font: { weight: 'bold' } } },
      y: {
        beginAtZero: true,
        border: { display: false, dash: [4, 4] },
        grid: { color: '#e2e8f0' },
        ticks: { callback: value => compactRupiah(Number(value)), maxTicksLimit: 5 },
      },
    },
  }
  return <Bar options={options} data={{
    labels: data.map(item => item.label),
    datasets: [
      { label: 'Pemasukan', data: data.map(item => item.income), backgroundColor: '#6ee7b7', hoverBackgroundColor: '#34d399', borderColor: '#000', borderWidth: 2, borderRadius: 8, borderSkipped: false, maxBarThickness: 30 },
      { label: 'Pengeluaran', data: data.map(item => item.expense), backgroundColor: '#fde68a', hoverBackgroundColor: '#fbbf24', borderColor: '#000', borderWidth: 2, borderRadius: 8, borderSkipped: false, maxBarThickness: 30 },
    ],
  }} />
}

export function CategoryDonut({ data }: { data: Array<{ category: string; amount: number }> }) {
  const total = data.reduce((sum, item) => sum + item.amount, 0)
  const options: ChartOptions<'doughnut'> = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '64%',
    plugins: {
      legend: { display: false },
      tooltip: {
        ...tooltipStyle,
        callbacks: { label: context => ` ${rupiah(Number(context.raw))} (${total ? Math.round(Number(context.raw) / total * 100) : 0}%)` },
      },
    },
  }
  return <Doughnut options={options} data={{
    labels: data.map(item => item.category),
    datasets: [{
      data: data.map(item => item.amount),
      backgroundColor: data.map(item => categoryMeta(item.category).color),
      borderColor: '#000',
      borderWidth: 2,
      hoverOffset: 10,
    }],
  }} />
}

