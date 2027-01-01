/* Fazla mesai hesaplama — 4857 sayili Is Kanunu Md.41 temel alinir.
   Bilgilendirme amaçlidir; hukuki karar degildir. */
(function (win, doc) {
  'use strict';
  var config = doc.getElementById('overtime-config');
  if (!config) return;
  try {
    var settings = JSON.parse(config.textContent);
    var form = doc.getElementById('overtime-form');
    if (!form) throw new Error('Overtime form is missing.');
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var monthlyGross = Number(doc.getElementById('ot-salary').value);
      var weeklyHours = Number(doc.getElementById('ot-weekly-hours').value);
      var overtimeHours = Number(doc.getElementById('ot-hours').value);
      var result = doc.getElementById('result');
      var lang = doc.documentElement.lang || 'tr';
      var messages = settings.messages[lang] || settings.messages.tr;

      var errors = [];
      if (!Number.isFinite(monthlyGross) || monthlyGross <= 0) errors.push(messages.salary);
      if (!Number.isFinite(weeklyHours) || weeklyHours < 1 || weeklyHours > 60) errors.push(messages.weekly);
      if (!Number.isFinite(overtimeHours) || overtimeHours < 0 || overtimeHours > 300) errors.push(messages.hours);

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

      // Saatlik ucret = aylik brut / (haftalik calisma saati * 4.33)
      var hourlyRate = monthlyGross / (weeklyHours * 4.33);
      // Fazla mesai katsayisi %50 (Md.41)
      var otRate = hourlyRate * 1.5;
      var otTotal = otRate * overtimeHours;

      var formatCurrency = function (val) {
        var locale = lang === 'en' ? 'en-GB' : lang === 'de' ? 'de-DE' : lang === 'ar' ? 'ar' : 'tr-TR';
        return new Intl.NumberFormat(locale, { style: 'currency', currency: 'TRY', minimumFractionDigits: 2 }).format(val);
      };

      var resultData = [
        [messages.hourly, formatCurrency(hourlyRate)],
        [messages.otRate, formatCurrency(otRate)],
        [messages.otHours, overtimeHours + ' ' + messages.hourLabel],
        [messages.otTotal, formatCurrency(otTotal)]
      ];

      resultData.forEach(function (entry, index) {
        var row = doc.createElement('div');
        row.className = 'calc-result-row';
        var label = doc.createElement('span');
        var value = doc.createElement('strong');
        label.textContent = entry[0];
        value.textContent = entry[1];
        if (index === resultData.length - 1) value.className = 'highlight';
        row.append(label, value);
        result.appendChild(row);
      });

      if (overtimeHours > 270) {
        var warn = doc.createElement('p');
        warn.className = 'calc-warning';
        warn.textContent = messages.capped;
        result.appendChild(warn);
      }

      var note = doc.createElement('p');
      note.className = 'calc-note';
      note.textContent = messages.disclaimer;
      result.appendChild(note);
    });
  } catch (error) {
    var fail = doc.getElementById('calculator-config-error');
    if (fail) fail.hidden = false;
    console.error('Overtime calculator configuration is invalid.', error);
  }
})(window, document);
