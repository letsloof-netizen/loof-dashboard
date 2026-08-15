"use client";

import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';

ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend
);

export default function BarGraph({
    labels,
    data,
    yLabelVisible = true,
    color = '#48ABB8',
    title = 'Dataset',
    formatValue = null
}) {
    const options = {
        responsive: true,
        plugins: {
            title: {
                display: false,
            },
            legend: {
                display: false, // Hide the legend
            },
            tooltip: {
                callbacks: {
                    label: function (context) {
                        let value = context.parsed.y;
                        if (formatValue) {
                            value = formatValue(value);
                        }
                        return `${title}: ${value}`;
                    }
                }
            }
        },
        scales: {
            y: {
                ticks: {
                    display: yLabelVisible, // Hide Y-axis labels
                    callback: function (value) {
                        if (formatValue) {
                            return formatValue(value);
                        }
                        return value;
                    }
                },
                grid: {
                    display: true, // Show Y-axis grid lines
                },
            },
            x: {
                grid: {
                    display: false, // Hide X-axis grid lines
                },
            },
        },
    };

    const chartData = {
        labels,
        datasets: [
            {
                label: title,
                data: data || labels.map(() => 0), // Use provided data or fallback to zeros
                backgroundColor: color,
                borderRadius: 4,
                borderSkipped: false,
            },
        ],
    };

    return <Bar options={options} data={chartData} />;
}