/* Browser and Node use the same pure scoring function. No network or storage access. */
(function (root) {
  "use strict";
  function check(model) {
    const fail = () => { throw Error("Incomplete or invalid model parameters."); };
    if (!model || model.version !== 1 || !["fitted", "tables"].includes(model.source)) fail();
    for (const [side, k, n] of [["R", 3, 9], ["D", 5, 4]]) {
      const m = model[side];
      if (!m || !Array.isArray(m.fields) || !Array.isArray(m.classes) ||
          m.fields.length !== n || m.classes.length !== k ||
          new Set(m.fields.map(f => f.key)).size !== n) fail();
      for (const f of m.fields) {
        if (!f.key.startsWith(side === "R" ? "Recip_" : "Donor_") ||
            typeof f.binary !== "boolean" || ![f.min,f.max,f.low,f.high,f.fill].every(Number.isFinite) ||
            !(f.min <= f.low && f.low <= f.fill && f.fill <= f.high && f.high <= f.max) ||
            (f.binary && (f.min !== 0 || f.max !== 1 || ![0,1].includes(f.fill)))) fail();
      }
      for (let i=1; i<=k; i++) {
        const c = m.classes.find(x => x.label === side+i);
        if (!c || !Number.isFinite(c.bias) || c.weights.length !== n || !c.weights.every(Number.isFinite)) fail();
      }
    }
    if (model.mapping !== null) {
      if (Object.keys(model.mapping).length !== 15 || new Set(Object.values(model.mapping)).size !== 3) fail();
      for (const r of model.R.classes) for (const d of model.D.classes)
        if (!["I","II","III"].includes(model.mapping[r.label+d.label])) fail();
    }
    return true;
  }

  function classify(part, input, allowMissing, changes) {
    let count = 0;
    const x = part.fields.map(f => {
      const raw = input[f.key];
      if (raw == null || raw === "") {
        if (!allowMissing) throw Error("Complete all fields or enable missing-value imputation.");
        changes.push({key:f.key, type:"imputed", value:f.fill});
        return f.fill;
      }
      if (!Number.isFinite(raw) || raw < f.min || raw > f.max || (f.binary && ![0,1].includes(raw)))
        throw Error("Check the value for "+f.title+".");
      count++;
      const v = Math.min(f.high, Math.max(f.low,raw));
      if (raw !== v) changes.push({key:f.key, type:"clipped", value:v});
      return v;
    });
    if (!count) throw Error("Enter at least one value for both recipient and donor.");
    const scores = part.classes.map(c => c.weights.reduce((s,w,i) => s+w*x[i], c.bias));
    if (!scores.every(Number.isFinite)) throw Error("Invalid model score.");
    const max = Math.max(...scores);
    const exp = scores.map(s => Math.exp(s-max));
    const sum = exp.reduce((a,b) => a+b,0);
    const probabilities = exp.map((v,i) => ({label:part.classes[i].label, p:v/sum}));
    return {label:part.classes[scores.indexOf(max)].label, probabilities};
  }

  function predict(model, input, allowMissing=false) {
    check(model);
    const changes = [];
    const R = classify(model.R,input,allowMissing,changes);
    const D = classify(model.D,input,allowMissing,changes);
    const pair = R.label+D.label;
    return {R,D,pair,grade:model.mapping ? model.mapping[pair] : null,changes};
  }
  const api = {check,predict};
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.LTx = api;
})(globalThis);
