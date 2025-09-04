import Papa from "papaparse";
import { useEffect, useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis
} from "recharts";




import * as XLSX from "xlsx";
import "./App.css";

// 9 Unique Colors
const chartColors = [ 
  "#3a3adeff", 
  "#2d2dc7ff",
  "#4545c0ff", 
  "#345fe1ff", 
  "#4979d1ff"

];

function App() {<p>hi</p>
 
  const [charts, setCharts] = useState(() => {
    const saved = localStorage.getItem("charts");
    return saved
      ? JSON.parse(saved)
      : Array(9).fill().map(() => ({
          title: "Untitled",
          type: "line",
          data: [{ name: "A", value: 10 }, { name: "B", value: 20 }],
        }));
  });

  const [fileData, setFileData] = useState([]);
  const [manualName, setManualName] = useState("");
  const [manualValue, setManualValue] = useState("");
  const [selectedChart, setSelectedChart] = useState(0);
  const [fullscreenChart, setFullscreenChart] = useState(null);

  
  useEffect(() => {
    localStorage.setItem("charts", JSON.stringify(charts));
  }, [charts]);

  
  const handleCSV = (e) => {
    const file = e.target.files[0];
    Papa.parse(file, {
      header: true,
      complete: (result) => {
        setFileData(result.data.map(d => ({ name: d.name, value: +d.value })));
      },
    });
  };

  
  const handleExcel = (e) => {
    const file = e.target.files[0];
    const reader = new FileReader();
    reader.onload = (evt) => {
      const data = new Uint8Array(evt.target.result);
      const workbook = XLSX.read(data, { type: "array" });
      const sheet = workbook.Sheets[workbook.SheetNames[0]];
      const json = XLSX.utils.sheet_to_json(sheet);
      setFileData(json.map(d => ({ name: d.name, value: +d.value })));
    };
    reader.readAsArrayBuffer(file);
  };

  
  const saveChart = (index) => {
    const updated = [...charts];
    updated[index].data = fileData.length > 0 ? fileData : updated[index].data;
    if (manualName && manualValue) {
      updated[index].data = [
        ...updated[index].data,
        { name: manualName, value: +manualValue },
      ];
    }
    setCharts(updated);   
    setFileData([]);
    setManualName("");
    setManualValue("");
  };

  
  const deleteChart = (index) => {
    const updated = [...charts];
    updated[index].data = [];
    setCharts(updated);
  };

  
  
  const handleDoubleClick = (index) => setFullscreenChart(index);
  const closeFullscreen = () => setFullscreenChart(null);

  // Render chart types (same as yours, untouched!)
  const renderChart = (chart, index, big = false) => {
    const width = big ? 1230 : 350;
    const height = big ? 525 : 200;

    switch (chart.type) {
      case "line":
        return (
          <LineChart width={width} height={height} data={chart.data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Line type="monotone" dataKey="value" stroke={chartColors[index]} />
          </LineChart>
        );
      case "bar":
  return (
    <BarChart width={width} height={height} data={chart.data}>
      <CartesianGrid strokeDasharray="3 3" />
      <XAxis 
        dataKey="name" 
        tick={big ? { fontSize: 15, fill: "#000" } : true} 
      />
      <YAxis 
        tick={big ? { fontSize: 14, fill: "#000" } : false} 
      />
      <Tooltip contentStyle={{ fontSize: big ? 17 : 14 }} />
      {big && <Legend wrapperStyle={{ fontSize: 12 }} />}
      <Bar dataKey="value" fill={chartColors[index]}>
        <LabelList 
          dataKey="value" 
          position="top" 
          style={{ fontSize: big ? 15: 6, fill: "#000" }} 
    
          angle={360}
          
         
        />
      </Bar>
    </BarChart>
  );
     case "pie":
  if (big) {
    return (
      <div style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        minWidth: "900px",
        minHeight: "480px",
        width: "100%",
        height: "100%",
        padding: "32px"
      }}>
        <div style={{
          width: "440px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}>
          {/* PIE CHART */}
          {(chart.data && chart.data.length > 0) ? (
            <PieChart width={400} height={400}>
              <Pie
                data={chart.data}
                dataKey="value"
                nameKey="name"
                cx={200}
                cy={200}
                stroke="none"
                outerRadius={150}
                labelLine={false}
                fill={chartColors[index]}
                
                
              >
                {chart.data.map((_, i) => (
                  <Cell key={i} fill={chartColors[i % chartColors.length]} />
                ))}
              </Pie>
              <Tooltip
  wrapperStyle={{ fontSize: "16px", background: "#fff", color: "#0a2eb4c7", borderRadius: "8px", boxShadow: "0 1px 6px #eee" }}
  formatter={(value, name) => [`${value}`, `${name}`]}
/>
            </PieChart>
          ) : (
            <div>No data found for Pie!</div>
          )}
        </div>
        {/* LEGEND */}
        <div className="pie-legend"
          style={{
            width: "630px",
            maxHeight: "400px",
            overflowY: "auto",
            marginLeft: "40px",
            fontSize: "20px",
            background: "white",
            borderRadius: "16px",
            padding: "24px",
            boxShadow: "-2px -2px 10px silver, 2px 2px 10px silver"
          }}>
          {chart.data && chart.data.map((item, i) => (
            <div key={i}
              style={{
                display: "flex",
                alignItems: "center",
                marginBottom: 18
              }}>
              <span style={{
                display: "inline-block",
                width: 18,
                height: 18,
                borderRadius: "50%",
                background: chartColors[i % chartColors.length],
                marginRight: 12
              }} />
              <span style={{ color: "#222", fontWeight: "bold" }}>
                {item.name}: {item.value}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  } else {
    // Normal (card) mode below
    return (
      <div style={{ display: "flex", alignItems: "center", height: "180px" }}>
        <PieChart width={350} height={200}>
          <Pie
            data={chart.data}
            dataKey="value"
            nameKey="name"
            cx={160}
            cy={150}
            stroke="none"
            outerRadius={120}
            labelLine={false}
            fill={chartColors[index]}
          >
            {chart.data && chart.data.map((_, i) => (
              <Cell key={i} fill={chartColors[i % chartColors.length]} />
            ))}
          </Pie>
          <Tooltip
  wrapperStyle={{ fontSize: "12px", background: "#fff", color: "#0a2eb4c7", borderRadius: "8px", boxShadow: "0 1px 6px #eee" }}
  formatter={(value, name) => [`${value}`, `${name}`]}></Tooltip>
        </PieChart>
        <div
         className="pie-legend"
          style={{
            
            maxHeight: "170px",
            overflowY: "auto",
            marginRight: "1px",
            fontSize: "14px",
            width: "500px"
          }}
        >
          {chart.data && chart.data.map((item, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", marginBottom: 2 }}>
              <span style={{
                display: "inline-block",
                width: 10, height: 10,
                borderRadius: "50%",
                background: chartColors[i % chartColors.length],
                marginRight: 15
              }}></span>
              <span style={{color: "#333"}}>{item.name}: {item.value}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }
     
   
      case "scatter":
        return (
          <ScatterChart width={width} height={height}>
            <CartesianGrid />
            <XAxis dataKey="x" />
            <YAxis dataKey="y" />
            <ZAxis dataKey="z" range={[60, 400]} />
            <Tooltip />
            <Scatter
              data={chart.data.map((d, i) => ({ x: i, y: d.value, z: d.value }))}
              fill={chartColors[index]}
              
              
            />
          </ScatterChart>
        );
        
      
      case "candlestick":
        return (
          <BarChart width={width} height={height} data={chart.data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis tick={big ? { fontSize: 14, fill: "#000" } : false} />
            <Tooltip />
            <Bar dataKey="value">
              {chart.data.map((d, i) => (
                <Cell key={i} fill={i % 2 === 0 ? "rgba(27, 227, 27, 0.5)" : "rgba(250, 0, 0, 0.5)"} />
              ))}
            </Bar>
          </BarChart>
        );
        
        case "donut":
  if (big) {
    return (
      <div style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        minWidth: "900px",
        minHeight: "480px",
        width: "100%",
        height: "100%",
        padding: "32px"
      }}>
        <div style={{
          width: "500px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}>
          <PieChart width={400} height={400}>
            <Pie
              data={chart.data}
              dataKey="value"
              nameKey="name"
              cx={200}
              cy={200}
              innerRadius={100}         
              outerRadius={150}
              labelLine={false}
              fill={chartColors[index]}
            >
              {chart.data.map((_, i) => (
                <Cell key={i} fill={chartColors[i % chartColors.length]} />
              ))}
            </Pie>
            <Tooltip
  wrapperStyle={{ fontSize: "16px", background: "#fff", color: "#0a2eb4c7", borderRadius: "8px", boxShadow: "0 1px 6px #eee" }}
  formatter={(value, name) => [`${value}`, `${name}`]}></Tooltip>
          </PieChart>
        </div>
        <div
          className="pie-legend"   
          style={{
            width: "600px",
            maxHeight: "400px",
            overflowY: "auto",
            marginLeft: "40px",
            fontSize: "20px",
            background: "white",
            borderRadius: "16px",
            padding: "24px",
             boxShadow: "-2px -2px 10px silver, 2px 2px 10px silver"
          }}>
          {chart.data && chart.data.map((item, i) => (
            <div key={i}
              style={{
                display: "flex",
                alignItems: "center",
                marginBottom: 18
              }}>
              <span style={{
                display: "inline-block",
                width: 18,
                height: 18,
                borderRadius: "50%",
                background: chartColors[i % chartColors.length],
                marginRight: 12
              }} />
              <span style={{ color: "#222", fontWeight: "bold" }}>
                {item.name}: {item.value}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  } else {
    
    return (
      <div style={{ display: "flex", alignItems: "center", height: "180px" }}>
        <PieChart width={350} height={200}>
          <Pie
            data={chart.data}
            dataKey="value"
            nameKey="name"
            cx={120}
            cy={140}
            innerRadius={50}
            outerRadius={80}
            labelLine={false}
            fill={chartColors[index]}
          >
            {chart.data && chart.data.map((_, i) => (
              <Cell key={i} fill={chartColors[i % chartColors.length]} />
            ))}
          </Pie>
          <Tooltip
  wrapperStyle={{ fontSize: "12px", background: "#fff", color: "#0a2eb4c7", borderRadius: "8px", boxShadow: "0 1px 6px #eee" }}
  formatter={(value, name) => [`${value}`, `${name}`]}></Tooltip>
        </PieChart>
        <div
          className="pie-legend"
          style={{
            maxHeight: "170px",
            overflowY: "auto",
            marginLeft: "-50px",
            fontSize: "14px",
            width: "420px"
          }}
        >
          {chart.data && chart.data.map((item, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", marginBottom: 2 }}>
              <span style={{
                display: "inline-block",
                width: 10, height: 10,
                borderRadius: "50%",
                background: chartColors[i % chartColors.length],
                marginRight: 6
              }}></span>
              <span style={{color: "#333"}}>{item.name}: {item.value}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }
    
case "area":
  return (
    <AreaChart width={width} height={height} data={chart.data}>
      <CartesianGrid strokeDasharray="3 3" />
      <XAxis dataKey="name" />
      <YAxis  tick={big ? { fontSize: 10, fill: "#000" } :false }/>
      <Tooltip />
      <Area
        type="monotone"
        dataKey="value"
        stroke="rgb(17, 17, 250)"
        fill="rgb(17, 17, 250)"
      >
        <LabelList
          dataKey="value"
          position="top"
          style={{ fontSize: big ? 12 : 6, fill: "#000" }}
        />
        
      </Area>
    </AreaChart>
  );
  
case "sparkline":
  return (
    <LineChart
      width={width}
      height={height}
      data={chart.data} // data = [{ name: "Jan", value: 400 }, ...]
      margin={{ top: 20, right: 20, left: 20, bottom: 20 }}
    >
      <XAxis dataKey="name" hide={true} />
      <YAxis hide={true} />
      <Tooltip contentStyle={{ fontSize: 14, padding: 5 }} cursor={{ stroke: "#1f6fb0ff" }} />
      <Line
        type="monotone"
        dataKey="value"
        stroke="#1f6fb0ff"
        strokeWidth={2}
        dot={{ r: 4 }}
        label={({ x, y, value }) => (
          <>
            {/* Shadow layer for 3D effect */}
            <text x={x + 1} y={y + 1} textAnchor="middle" fill="rgba(0,0,200,0.0)" fontSize={10}>
              {value}
            </text>
            {/* Top layer */}
            <text x={x} y={y} textAnchor="middle" fill="transparent" fontSize={10}>
              {value}
            </text>
          </>
        )}
      />
    </LineChart>
  );
      case "table":
        return (
          <table className="chart-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Value</th>
              </tr>
            </thead>
            <tbody>
              {chart.data.map((d, i) => (
                <tr key={i}>
                  <td>{d.name}</td>
                  <td>{d.value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        );
      default:
        return <p>No chart</p>;
    }
  };

  return (
    <div className="app">
      {/* Input Section */}
      <div className="input-card">
        
        <strong>Hi, Iam Badrinath<br></br>Note:
For uploading, always save your CSV or Excel files using short, simple names like ex.csv, bs.csv, ex.xlsx, or bs.xlsx.
You can also add your data manually by entering names and values.</strong><h2>Add Data</h2>
        <input className="csvfile" type="file" accept=".csv" onChange={handleCSV} />
        <input className="excelfile" type="file" accept=".xlsx" onChange={handleExcel} />
        <br />
        <input
          className="name"
          type="text"
          placeholder="Name"
          value={manualName}
          onChange={(e) => setManualName(e.target.value)}
        />
        <input
          className="value"
          type="number"
          placeholder="Value"
          value={manualValue}
          onChange={(e) => setManualValue(e.target.value)}
        />
        <br />
        <select className="select"
          value={selectedChart}
          onChange={(e) => setSelectedChart(+e.target.value)}
        >
          {charts.map((_, i) => (
            <option key={i} value={i}>
              Chart {i + 1}
            </option>
          ))}
        </select>
        <button className="savetochart" onClick={() => saveChart(selectedChart)}>Save to Chart</button>
        <p>Dashboard with 9 types of charts. Users can add data, save it, and the dashboard remembers everything
           even after refresh. It helps in better data visualization and management.</p>
      </div>
      

      {/* Charts Grid */}
      <div className="charts-grid">
        {charts.map((chart, i) => (
          <div
            key={i}
            className="card"
            style={{ color: chartColors[i % chartColors.length] }}
          >
            <div className="card-title">
              <input
                type="text"
                value={chart.title}
                onChange={(e) => {
                  const updated = [...charts];
                  updated[i].title = e.target.value;
                  setCharts(updated);
                }}
              />
            </div>
            <div className="chart-wrap" onDoubleClick={() => handleDoubleClick(i)}>
              {renderChart(chart, i)}
            </div>
            <div className="controls">
              <select className="select"
                value={chart.type}
                onChange={(e) => {
                  const updated = [...charts];
                  updated[i].type = e.target.value;
                  setCharts(updated);
                }}
              > <option value="bar">Bar Chart</option>
                <option value="line">Line Chart</option>
                <option value="pie">Pie Chart</option>
                <option value="scatter">Scatter Plot</option>
                <option value="candlestick">Candlestick Chart</option>
                <option value="area">Area Plot</option>
                <option value="sparkline">Sparkline Chart</option>
                <option value="table">Table Chart</option>
                <option value="donut">Donut Chart</option>
              </select>
              <div className="action-group">
                <button className="save" onClick={() => saveChart(i)}>Save</button>
                <button className="delete" onClick={() => deleteChart(i)}>Delete</button>
                
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Fullscreen Modal */}
      {fullscreenChart !== null && (
        <div className="fullscreen-overlay" onClick={closeFullscreen}>
          <div className="fullscreen-content">
            {renderChart(charts[fullscreenChart], fullscreenChart, true)}
          </div>
        </div>
      )}
    </div>
  );
}

export default App;