import React, { useEffect, useRef, useState, useCallback } from "react";
import { getNetwork } from "../api/client";
import "./OffenderNetwork.css";

// Requires vis-network loaded globally, e.g. in public/index.html:
// <script src="https://unpkg.com/vis-network/standalone/umd/vis-network.min.js"></script>

const RISK_COLORS = {
  HIGH: "#c0392b",
  MEDIUM: "#d98c2b",
  LOW: "#3c8a5c",
};

const SEVERITY_BORDER = {
  CRITICAL: "#c0392b",
  HIGH: "#d98c2b",
  MEDIUM: "#d9b32b",
  LOW: "#3c8a5c",
};

export default function OffenderNetwork() {
  const containerRef = useRef(null);
  const networkRef = useRef(null);
  const edgesDataRef = useRef(null);
  const nodesDataRef = useRef(null);
  const [graph, setGraph] = useState(null);
  const [selectedCluster, setSelectedCluster] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [debugSize, setDebugSize] = useState("");

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    getNetwork()
      .then((data) => {
        if (!cancelled) setGraph(data);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || "Failed to load network");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const recenter = useCallback(() => {
    if (networkRef.current) {
      networkRef.current.fit({ animation: { duration: 400, easingFunction: "easeInOutQuad" } });
    }
  }, []);

  useEffect(() => {
    if (!graph || !containerRef.current || !window.vis) return;

    const clusterRisk = Object.fromEntries(
      graph.clusters.map((c) => [c.clusterId, c.riskLevel])
    );

    const nodes = new window.vis.DataSet(
      graph.nodes.map((n) => ({
        id: n.id,
        label: `#${n.id}\n${n.category}`,
        title: `${n.title}\n${n.district} \u00b7 ${n.status}\n${n.occurredAt ?? ""}`,
        color: {
          background: RISK_COLORS[clusterRisk[n.clusterId]] || "#8a94a6",
          border: SEVERITY_BORDER[n.severity] || "#1a2942",
          highlight: { background: "#1a2942", border: "#1a2942" },
        },
        font: { color: "#f6f7f9", face: "IBM Plex Mono", size: 11 },
        group: n.clusterId,
      }))
    );

    const edges = new window.vis.DataSet(
      graph.edges.map((e, i) => ({
        id: i,
        from: e.source,
        to: e.target,
        color: { color: "#c7ccd6", highlight: "#1a2942" },
        width: 1.5,
        smooth: { type: "continuous" },
      }))
    );

    nodesDataRef.current = nodes;
    edgesDataRef.current = edges;

    // Instead of trusting the container's clientWidth/clientHeight (which
    // depends on the flex/CSS chain having fully resolved by the time this
    // effect runs — the source of every earlier sizing bug here), compute
    // hard pixel dimensions directly from the window and pass them straight
    // into vis-network's own width/height options. vis-network then never
    // has to "guess" the container size at all.
    const sidebarWidth = 300;
    const toolbarHeight = 45;
    const pageChromeHeight = 120; // matches .offender-network's fixed top offset
    const graphWidth = Math.max(400, window.innerWidth - sidebarWidth - 20);
    const graphHeight = Math.max(400, window.innerHeight - pageChromeHeight - toolbarHeight);
    setDebugSize(`${graphWidth} x ${graphHeight}`);

    const options = {
      width: `${graphWidth}px`,
      height: `${graphHeight}px`,
      physics: {
        solver: "forceAtlas2Based",
        forceAtlas2Based: { gravitationalConstant: -60, springLength: 90, springConstant: 0.06 },
        stabilization: { iterations: 150 },
      },
      interaction: { hover: true, tooltipDelay: 100 },
      nodes: { shape: "dot", size: 16, borderWidth: 2 },
      layout: { improvedLayout: true },
    };

    if (networkRef.current) {
      networkRef.current.destroy();
      networkRef.current = null;
    }

    const net = new window.vis.Network(containerRef.current, { nodes, edges }, options);
    networkRef.current = net;

    net.once("stabilizationIterationsDone", () => {
      net.fit({ animation: { duration: 400, easingFunction: "easeInOutQuad" } });
      net.setOptions({ physics: false });
    });

    // Hover-highlight: dim everything except the hovered node's cluster.
    net.on("hoverNode", (params) => {
      const connected = new Set(net.getConnectedNodes(params.node));
      connected.add(params.node);
      nodes.update(
        graph.nodes.map((n) => ({
          id: n.id,
          opacity: connected.has(n.id) ? 1 : 0.25,
        }))
      );
    });
    net.on("blurNode", () => {
      nodes.update(graph.nodes.map((n) => ({ id: n.id, opacity: 1 })));
    });

    net.on("click", (params) => {
      if (params.nodes.length > 0) {
        const node = graph.nodes.find((n) => n.id === params.nodes[0]);
        if (node) {
          const cluster = graph.clusters.find((c) => c.clusterId === node.clusterId);
          setSelectedCluster(cluster || null);
        }
      }
    });

    // Window resize (e.g. maximizing the browser) — recompute hard
    // dimensions and hand them to vis-network the same explicit way.
    const handleWindowResize = () => {
      const w = Math.max(400, window.innerWidth - sidebarWidth - 20);
      const h = Math.max(400, window.innerHeight - pageChromeHeight - toolbarHeight);
      setDebugSize(`${w} x ${h}`);
      net.setSize(`${w}px`, `${h}px`);
      net.redraw();
      net.fit();
    };
    window.addEventListener("resize", handleWindowResize);

    return () => {
      window.removeEventListener("resize", handleWindowResize);
      net.destroy();
      networkRef.current = null;
    };
  }, [graph]);

  const focusCluster = (cluster) => {
    setSelectedCluster(cluster);
    if (networkRef.current && cluster) {
      networkRef.current.fit({
        nodes: cluster.caseIds,
        animation: { duration: 400, easingFunction: "easeInOutQuad" },
      });
    }
  };

  if (loading) {
    return <div className="offender-network offender-network--empty">Loading network{"\u2026"}</div>;
  }
  if (error) {
    return <div className="offender-network offender-network--empty">Couldn't load network: {error}</div>;
  }
  if (!graph || graph.clusters.length === 0) {
    return (
      <div className="offender-network offender-network--empty">
        No linked cases yet. Networks appear once crime reports share linkedCaseIds.
      </div>
    );
  }

  const highRiskCount = graph.clusters.filter((c) => c.riskLevel === "HIGH").length;
  const filteredClusters = graph.clusters.filter((c) => {
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    return (
      c.clusterId.toLowerCase().includes(q) ||
      c.dominantCategory.toLowerCase().includes(q) ||
      c.caseIds.some((id) => String(id).includes(q))
    );
  });

  return (
    <div className="offender-network">
      <aside className="offender-network__sidebar">
        <h3>Case Networks</h3>
        <div className="offender-network__stats">
          <div className="offender-network__stat">
            <span className="offender-network__stat-value">{graph.clusters.length}</span>
            <span className="offender-network__stat-label">clusters</span>
          </div>
          <div className="offender-network__stat">
            <span className="offender-network__stat-value">{graph.nodes.length}</span>
            <span className="offender-network__stat-label">cases</span>
          </div>
          <div className="offender-network__stat offender-network__stat--risk">
            <span className="offender-network__stat-value">{highRiskCount}</span>
            <span className="offender-network__stat-label">high risk</span>
          </div>
        </div>

        <input
          className="offender-network__search"
          type="text"
          placeholder="Filter clusters, category, case #..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />

        <ul className="offender-network__cluster-list">
          {filteredClusters.map((c) => (
            <li
              key={c.clusterId}
              className={`offender-network__cluster-item risk-${c.riskLevel.toLowerCase()} ${
                selectedCluster?.clusterId === c.clusterId ? "is-selected" : ""
              }`}
              onClick={() => focusCluster(c)}
            >
              <span className="offender-network__cluster-id">{c.clusterId}</span>
              <span className="offender-network__cluster-meta">
                {c.size} cases {"\u00b7"} {c.dominantCategory}
              </span>
              <span className={`offender-network__risk-badge risk-${c.riskLevel.toLowerCase()}`}>
                {c.riskLevel}
              </span>
            </li>
          ))}
          {filteredClusters.length === 0 && (
            <li className="offender-network__no-match">No clusters match "{query}"</li>
          )}
        </ul>

        {selectedCluster && (
          <div className="offender-network__detail">
            <h4>{selectedCluster.clusterId}</h4>
            <p>Case IDs: {selectedCluster.caseIds.join(", ")}</p>
            <button className="offender-network__recenter-btn" onClick={() => focusCluster(selectedCluster)}>
              Zoom to cluster
            </button>
          </div>
        )}
      </aside>

      <div className="offender-network__graph-wrap">
        <div className="offender-network__toolbar">
          <div className="offender-network__legend">
            <span className="offender-network__legend-item">
              <i className="offender-network__legend-dot risk-high" /> High risk
            </span>
            <span className="offender-network__legend-item">
              <i className="offender-network__legend-dot risk-medium" /> Medium risk
            </span>
            <span className="offender-network__legend-item">
              <i className="offender-network__legend-dot risk-low" /> Low risk
            </span>
          </div>
          <button className="offender-network__recenter-btn" onClick={recenter}>
            Fit to screen
          </button>
          {debugSize && <span className="offender-network__debug-size">canvas: {debugSize}</span>}
        </div>
        <div className="offender-network__graph" ref={containerRef} />
      </div>
    </div>
  );
}