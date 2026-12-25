"use strict";
(() => {
  const $ = id => document.getElementById(id);
  const el = (tag,text,cls) => {
    const node = document.createElement(tag);
    if (text != null) node.textContent = text;
    if (cls) node.className = cls;
    return node;
  };
  const model = window.LTX_MODEL;
  try { window.LTx.check(model); }
  catch {
    $("critical").hidden = false;
    $("critical").textContent = "Model unavailable. Check the deployed parameter file.";
    $("form").hidden = true;
    return;
  }
  const labels = {R:"Recipient",D:"Donor"};
  const fields = model.R.fields.concat(model.D.fields);
  const controls = new Map();
  const priorities = ["Recip_Age","Recip_BMI","Recip_FuncStatus","Recip_FEV1",
    "Recip_FVC","Recip_PCO2","Recip_Creatinine","Recip_O2","Recip_ECMO",
    "Donor_Age","Donor_BMI","Donor_PF_Ratio","Donor_PCO2"];
  const example = {Recip_FuncStatus:.5, Recip_FEV1:42, Recip_FVC:55, Recip_O2:5,
    Recip_Creatinine:.9, Recip_Age:58, Recip_BMI:24.3, Recip_PCO2:43, Recip_ECMO:0,
    Donor_Age:36, Donor_BMI:23.4, Donor_PF_Ratio:420, Donor_PCO2:39};
  let sample = false;
  const binaryLabels = f => f.key.endsWith("_Sex") ? ["Female","Male"] : ["No","Yes"];
  const priority = f => priorities.includes(f.key) ? priorities.indexOf(f.key) : 99;
  if (model.mapping) {
    $("intro").textContent = "Identify recipient and donor phenotypes and their posttransplant mortality risk group.";
    $("method-grade").hidden = false;
  }
  $("precision").textContent = model.source === "tables"
    ? "This implementation uses the exported coefficient and preprocessing tables. Rounding can affect assignments close to class boundaries."
    : "The model uses the exported parameters of the fitted classifiers.";
  for (const side of ["R","D"]) {
    const area = $(side === "R" ? "recipient" : "donor");
    for (const f of [...model[side].fields].sort((a,b) => priority(a)-priority(b))) {
      const block = el("div",null,"field");
      const label = el("label",f.title);
      label.htmlFor = f.key;
      const wrap = el("div",null,"control");
      const ctrl = el(f.binary ? "select" : "input");
      ctrl.id = f.key;
      ctrl.setAttribute("autocomplete","off");
      if (f.binary) {
        ctrl.add(new Option("Select",""));
        binaryLabels(f).forEach((name,i) => ctrl.add(new Option(name,String(i))));
      } else {
        ctrl.type = "text";
        ctrl.inputMode = "decimal";
        ctrl.maxLength = 18;
        ctrl.placeholder = f.key==="Recip_FuncStatus" ? "e.g. 0.5" : f.min+"–"+f.max;
        const unit = el("span",f.unit,"unit");
        unit.id = f.key+"Unit";
        ctrl.setAttribute("aria-describedby",unit.id+" "+f.key+"Error");
        wrap.append(unit);
      }
      const msg = el("span","","invalid");
      msg.id = f.key+"Error";
      if (f.binary) ctrl.setAttribute("aria-describedby",msg.id);
      wrap.prepend(ctrl);
      block.append(label,wrap,msg);
      area.append(block);
      controls.set(f.key,ctrl);
    }
  }
  $("scale").hidden = !controls.has("Recip_FuncStatus");
  $("pf").hidden = !controls.has("Donor_PF_Ratio");
  const focusFirst = () => controls.values().next().value.focus();
  function clearErrors() {
    $("error").hidden = true;
    controls.forEach((ctrl,key) => {
      ctrl.removeAttribute("aria-invalid");
      $(key+"Error").textContent = "";
    });
  }
  // These exported class IDs predate the ordering used in the paper.
  // Translate after scoring, including the probabilities. Keep the fitted model intact.
  const paperId = label => ({ R1:"R2", R2:"R1" })[label] || label;
  const riskName = { I:"Low risk", II:"Intermediate risk", III:"High risk" };
  function displayResult(raw) {
    if (!raw) return null;
    const R = { ...raw.R, label:paperId(raw.R.label),
      probabilities: raw.R.probabilities.map(({label,p}) => ({label:paperId(label),p}))
        .sort((a,b) => a.label.localeCompare(b.label)) };
    return { ...raw, R, pair:R.label + raw.D.label };
  }
  function state(raw) {
    const prediction = displayResult(raw);
    const root = $("result");
    root.replaceChildren();
    const count = [...controls.values()].filter(c => c.value.trim()!=="").length;
    $("progress").textContent = count+" / "+fields.length+" fields";
    $("details").replaceChildren();
    $("details").hidden = true;
    const value = !prediction ? "—" : model.mapping ? riskName[prediction.grade] : prediction.pair;
    root.append(el("div",model.mapping ? "Posttransplant mortality risk group" : "Phenotype pair","eyebrow"),
                el("strong",value,"risk-result"));
    const pair = el("div",null,"pair");
    for (const side of ["R","D"]) {
      const cell = el("div");
      cell.append(el("span",labels[side]),el("b",prediction ? prediction[side].label : "—"));
      pair.append(cell);
    }
    root.append(pair);
    if (!prediction) {
      root.append(el("p",sample ? "Illustrative values loaded. Select Calculate." :
        "Enter the characteristics and select Calculate.","note"));
      return;
    }
    root.append(el("p", (sample ? "Illustrative example. " : "") +
        (model.mapping ? "Phenotype pair "+prediction.pair+"." : "Phenotype classification only."),"note"));
    const details = $("details");
    details.hidden = false;
    if (prediction.changes.length) {
      details.append(el("h3","Values used by the model"));
      const list = el("ul");
      for (const c of prediction.changes) {
        const f = fields.find(f => f.key===c.key);
        const value = f.binary ? binaryLabels(f)[c.value] : Number(c.value.toPrecision(6));
        list.append(el("li",(c.key.startsWith("Recip_") ? "Recipient " : "Donor ")+
            f.title.toLowerCase()+" "+c.type+" to "+value));
      }
      details.append(list);
    }
    const box = el("details");
    box.append(el("summary","Phenotype probabilities"));
    for (const side of ["R","D"]) {
      box.append(el("h4",labels[side]));
      for (const row of prediction[side].probabilities) {
        const line = el("div",null,"prob");
        const bar = el("progress");
        bar.max = 1;
        bar.value = row.p;
        bar.setAttribute("aria-label",row.label);
        line.append(el("span",row.label),bar,el("span",(100*row.p).toFixed(1)+"%"));
        box.append(line);
      }
    }
    box.append(el("p","These probabilities describe phenotype assignment. They do not estimate survival."));
    details.append(box);
  }

  $("calculate").disabled = false;
  $("form").addEventListener("input", e => {
    if (e.target.id!=="impute") sample = false;
    clearErrors();
    state(null);
  });
  $("example").addEventListener("click",() => {
    for (const f of fields) controls.get(f.key).value = String(example[f.key] ?? f.fill);
    $("impute").checked = false;
    sample = true;
    clearErrors();
    state(null);
  });
  $("reset").addEventListener("click",() => {
    $("impute").checked = false;
    controls.forEach(c => { c.value=""; });
    sample = false;
    clearErrors();
    state(null);
    focusFirst();
  });
  $("form").addEventListener("submit", e => {
    e.preventDefault();
    clearErrors();
    state(null);
    const values = {};
    const impute = $("impute").checked;
    let first;
    for (const f of fields) {
      const ctrl = controls.get(f.key);
      const raw = ctrl.value.trim();
      let message = "";
      if (raw==="") {
        if (!impute) message="Required";
        values[f.key] = null;
      } else {
        const v = Number(raw);
        if (!/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(raw) || !Number.isFinite(v) ||
            v<f.min || v>f.max || (f.binary && v!==0 && v!==1)) message="Enter "+f.min+"–"+f.max;
        values[f.key] = v;
      }
      if (message) {
        ctrl.setAttribute("aria-invalid","true");
        $(f.key+"Error").textContent = message;
        if (!first) first = ctrl;
      }
    }
    if (first) {
      $("error").hidden = false;
      $("error").textContent = "Check the highlighted fields.";
      first.focus();
      return;
    }
    try {
      state(window.LTx.predict(model,values,impute));
      $("result").focus({preventScroll:true});
      if (window.matchMedia("(max-width: 850px)").matches) $("result").scrollIntoView({block:"center"});
    } catch (err) {
      $("error").textContent = err.message;
      $("error").hidden = false;
    }
  });
  state(null);
})();
