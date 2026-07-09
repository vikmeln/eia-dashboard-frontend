import { useEffect, useState } from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
  Title,
  Filler,
} from "chart.js";
import { Line } from "react-chartjs-2";
import "./App.css";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
  Title,
  Filler,
);

type ChartItem = {
  period: string;
  value: number;
};

type ApiResponse = {
  dataset: string;
  title: string;
  metric: string;
  data: ChartItem[];
};

const datasets = [
  { id: "us", name: "U.S. Nuclear Outages" },
  { id: "facility", name: "Facility Level Nuclear Outages" },
  { id: "generator", name: "Generator Level Nuclear Outages" },
];

const metrics = [
  { id: "percentOutage", name: "Percent Outage" },
  { id: "capacity", name: "Capacity" },
  { id: "outage", name: "Outage" },
];

function App() {
  const [selectedDataset, setSelectedDataset] = useState("us");
  const [selectedMetric, setSelectedMetric] = useState("percentOutage");
  const [limit, setLimit] = useState(30);

  const [chartItems, setChartItems] = useState<ChartItem[]>([]);
  const [title, setTitle] = useState("");
  const [metric, setMetric] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        setError("");

        const url = `http://127.0.0.1:8000/api/nuclear/${selectedDataset}?metric=${selectedMetric}&limit=${limit}`;

        const response = await fetch(url);

        if (!response.ok) {
          throw new Error("Failed to load data");
        }

        const data: ApiResponse = await response.json();

        setChartItems(data.data);
        setTitle(data.title);
        setMetric(data.metric);
      } catch (err) {
        setError("Error loading data from backend");
        setChartItems([]);
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, [selectedDataset, selectedMetric, limit]);

  const chartData = {
    labels: chartItems.map((item) => item.period),
    datasets: [
      {
        label: metric,
        data: chartItems.map((item) => item.value),
        tension: 0.3,
        fill: true,
        borderColor: "#7c3aed",
        backgroundColor: "rgba(124, 58, 237, 0.15)",
        pointBackgroundColor: "#7c3aed",
        pointBorderColor: "#7c3aed",
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        display: true,
      },
      title: {
        display: true,
        text: title,
      },
    },
    scales: {
      y: {
        beginAtZero: false,
        title: {
          display: true,
          text:
            selectedMetric === "percentOutage"
              ? "Percent (%)"
              : "Megawatts (MW)",
        },
      },
      x: {
        title: {
          display: true,
          text: "Date",
        },
      },
    },
  };

  return (
    <main className="app">
      <section className="hero">
        <h1>Nuclear Outages Dashboard</h1>
        <p className="description">
          Data from the EIA Open Data API. Select dataset, data type and period
          to view nuclear outage statistics.
        </p>
      </section>

      <section className="controls">
        <div className="control">
          <label htmlFor="dataset">Dataset</label>
          <select
            id="dataset"
            value={selectedDataset}
            onChange={(event) => setSelectedDataset(event.target.value)}
          >
            {datasets.map((dataset) => (
              <option key={dataset.id} value={dataset.id}>
                {dataset.name}
              </option>
            ))}
          </select>
        </div>

        <div className="control">
          <label htmlFor="metric">Data type</label>
          <select
            id="metric"
            value={selectedMetric}
            onChange={(event) => setSelectedMetric(event.target.value)}
          >
            {metrics.map((metric) => (
              <option key={metric.id} value={metric.id}>
                {metric.name}
              </option>
            ))}
          </select>
        </div>

        <div className="control">
          <label htmlFor="limit">Period</label>
          <select
            id="limit"
            value={limit}
            onChange={(event) => setLimit(Number(event.target.value))}
          >
            <option value={30}>30 days</option>
            <option value={60}>60 days</option>
            <option value={90}>90 days</option>
            <option value={180}>180 days</option>
          </select>
        </div>
      </section>

      <section className="chart-card">
        {loading && <p className="status">Loading data...</p>}
        {error && <p className="error">{error}</p>}
        {!loading && !error && chartItems.length > 0 && (
          <Line data={chartData} options={chartOptions} />
        )}
        {!loading && !error && chartItems.length === 0 && (
          <p className="status">No data available</p>
        )}
      </section>
    </main>
  );
}

export default App;
