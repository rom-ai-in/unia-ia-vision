(function () {
  var UI = window.JRUI;
  UI.hooks.push(function () {
    var D = UI.D, S = UI.S, nf = UI.nf, esc = UI.esc;
    var full = JR.compute(D.scoring);
    var prio = JR.compute(JR.subset(D.scoring, ["UC-01", "UC-02", "UC-03"]));
    function chf(n) {
      if (n == null || isNaN(n)) return "–";
      if (Math.abs(n) >= 1e6) return nf(n / 1e6, 2) + " " + S("sim.mio");
      return nf(Math.round(n), 0);
    }
    function seuil(t) {
      if (!t.pv_ben) return null;
      return (t.pv_cost * t.ss) / t.pv_ben;
    }
    function pb(v) {
      return v == null ? S("sim.never") : nf(v, 1) + " " + S("sim.years");
    }
    var names = [S("sim.low"), S("sim.mid"), S("sim.high")];
    function table(R) {
      var rows = [
        [S("sc.gain")].concat(R.scen.map(function (t) { return chf(t.ss); })),
        [S("sc.y1")].concat(R.scen.map(function (t) { return chf(t.cost[0]); })),
        [S("sc.rec")].concat(R.scen.map(function (t) { return chf(t.cost[4]); })),
        [S("sc.pb")].concat(R.scen.map(function (t) { return pb(t.payback); })),
        [S("sc.npv")].concat(R.scen.map(function (t) { return chf(t.npv); })),
        [S("sc.th")].concat(R.scen.map(function (t) { var x = seuil(t); return x == null ? "–" : chf(x); })),
      ];
      var h = "<table class='t'><thead><tr><th></th>" + names.map(function (n) { return "<th class='n'>" + esc(n) + "</th>"; }).join("") + "</tr></thead><tbody>";
      rows.forEach(function (r) {
        h += "<tr><td>" + esc(r[0]) + "</td>" + r.slice(1).map(function (c) { return "<td class='n'>" + c + "</td>"; }).join("") + "</tr>";
      });
      h += "</tbody></table>";
      R.scen.forEach(function (t, i) {
        if (t.npv < 0) h += "<p class='body'><b>" + esc(names[i]) + ".</b> " + esc(S("sc.neg")) + "</p>";
        else if (t.ben[0] < t.cost[0]) h += "<p class='body'><b>" + esc(names[i]) + ".</b> " + esc(S("sc.y1gap")) + "</p>";
      });
      return h;
    }
    var el = document.getElementById("scenP");
    if (el) el.innerHTML = table(prio);
    var el2 = document.getElementById("scenAll");
    if (el2) el2.innerHTML = table(full);
    var posts = D.scoring.costs.posts;
    var pel = document.getElementById("costPosts");
    if (pel && posts) {
      var keys = [["poc", "sc.poc"], ["integration", "sc.int"], ["hosting", "sc.host"], ["exploitation", "sc.ops"], ["governance", "sc.gov"]];
      var h = "<table class='t'><thead><tr><th></th>" + names.map(function (n) { return "<th class='n'>" + esc(n) + "</th>"; }).join("") + "</tr></thead><tbody>";
      keys.forEach(function (k) {
        h += "<tr><td>" + esc(S(k[1])) + "</td>" + posts[k[0]].map(function (v) { return "<td class='n'>" + nf(v, 0) + "</td>"; }).join("") + "</tr>";
      });
      var inf = D.scoring.costs.inference_chf_per_tx;
      h += "<tr><td>" + esc(S("sc.inf")) + "</td>" + inf.map(function (v) { return "<td class='n'>" + nf(v, 3) + " CHF</td>"; }).join("") + "</tr>";
      h += "</tbody></table>";
      pel.innerHTML = h;
    }
    var pr = document.getElementById("pRange");
    if (pr) pr.textContent = S(prio.scen.some(function (t) { return t.npv < 0; }) ? "sc.mix" : "sc.ok");
    var mid = prio.scen[1];
    var fig = document.getElementById("pFig");
    if (fig) {
      var cells = [[chf(mid.ss), S("sc.gain")], [chf(mid.cost[0]), S("sc.y1")], [chf(mid.npv), S("sc.npv")], [pb(mid.payback), S("sc.pb")]];
      fig.innerHTML = cells.map(function (x, i) {
        return '<div><div class="v' + (i === 0 ? " r" : "") + '">' + x[0] + '</div><div class="l">' + esc(x[1]) + "</div></div>";
      }).join("");
    }
    var nm = {};
    UI.ucs().forEach(function (x) { nm[x.id] = x.name; });
    var top = full.scores.filter(function (r) { return r.quadrant === "q_qw"; }).sort(function (a, b) { return a.rank - b.rank; }).slice(0, 5);
    var pTop = document.getElementById("pTop");
    if (pTop) {
      pTop.innerHTML = top.map(function (r) {
        return '<li><a href="outils/cas-usage.html#' + r.id + '"><span class="id">' + r.id + "</span> " + esc(nm[r.id] || r.name) + '</a><span class="g">CHF ' + nf(r.gain_mid / 1e6, 1) + " " + S("sim.mio") + "</span></li>";
      }).join("");
    }
  });
})();
