/* Yillik izin hesaplama — 4857 sayili Is Kanunu Md.53-60 temel alinir.
   Bilgilendirme amaçlidir; hukuki karar degildir. */
(function (win, doc) {
  'use strict';
  var config = doc.getElementById('annual-leave-config');
  if (!config) return;
  try {
    var settings = JSON.parse(config.textContent);
    var form = doc.getElementById('annual-leave-form');
    if (!form) throw new Error('Annual leave form is missing.');
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var years = Number(doc.getElementById('leave-years').value);
      var ageGroup = doc.getElementById('leave-age').value;
      var status = doc.getElementById('leave-status').value;
      var result = doc.getElementById('result');
      var lang = doc.documentElement.lang || 'tr';
      var messages = settings.messages[lang] || settings.messages.tr;

      var errors = [];
      if (!Number.isInteger(years) || years < 0 || years > 50) errors.push(messages.years);
      if (!ageGroup || !status) errors.push(messages.selection);

      result.replaceChildren();
      result.hidden = false;

      if (errors.length) {
        var error = doc.createElement('p');
        error.className = 'calc-warning';
        error.setAttribute('role', 'alert');
        error.textContent = errors.join(' ');
        result.appendChild(error);
        return;
      }

      // 4857 Md.53: Kideme gore izin suresi
      var baseDays = 0;
      if (years >= 1 && years < 5) baseDays = 14;
      else if (years >= 6 && years < 15) baseDays = 20;
      else if (years >= 15) baseDays = 26;

      // 18 yas alti ve 50 yas ustu en az 20 gun
      if (ageGroup === 'young' || ageGroup === 'senior') {
        baseDays = Math.max(baseDays, 20);
      }

      // Yer alti isleri icin 4 gun ek (Md.63)
      if (status === 'underground') baseDays += 4;

      // Sinir kontrolu
      if (years < 1) baseDays = 0;

      var resultData = [
        [messages.service, years + ' ' + messages.yearLabel],
        [messages.age, messages[ageGroup] || ageGroup],
        [messages.status, messages[status] || status],
        [messages.entitlement, baseDays + ' ' + messages.days]
      ];

      resultData.forEach(function (entry) {
        var row = doc.createElement('div');
        row.className = 'calc-result-row';
        var label = doc.createElement('span');
        var value = doc.createElement('strong');
        label.textContent = entry[0];
        value.textContent = entry[1];
        row.append(label, value);
        result.appendChild(row);
      });

      var note = doc.createElement('p');
      note.className = 'calc-note';
      note.textContent = messages.disclaimer;
      result.appendChild(note);

      if (years < 1) {
        var warn = doc.createElement('p');
        warn.className = 'calc-warning';
        warn.textContent = messages.noEntitlement;
        result.appendChild(warn);
      }
    });
  } catch (error) {
    var fail = doc.getElementById('calculator-config-error');
    if (fail) fail.hidden = false;
    console.error('Annual leave calculator configuration is invalid.', error);
  }
})(window, document);
