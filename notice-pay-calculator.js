/* Ihbar tazminati hesaplama — 4857 sayili Is Kanunu Md.17 temel alinir.
   Bilgilendirme amaçlidir; hukuki karar degildir. */
(function (win, doc) {
  'use strict';
  var config = doc.getElementById('notice-pay-config');
  if (!config) return;
  try {
    var settings = JSON.parse(config.textContent);
    var form = doc.getElementById('notice-pay-form');
    if (!form) throw new Error('Notice pay form is missing.');
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var months = Number(doc.getElementById('np-months').value);
      var salary = Number(doc.getElementById('np-salary').value);
      var result = doc.getElementById('result');
      var lang = doc.documentElement.lang || 'tr';
      var messages = settings.messages[lang] || settings.messages.tr;

      var errors = [];
      if (!Number.isFinite(months) || months < 0 || months > 600) errors.push(messages.months);
      if (!Number.isFinite(salary) || salary <= 0) errors.push(messages.salary);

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

      // 4857 Md.17: ihbar suresi
      var weeks = 0;
      if (months < 6) weeks = 2;
      else if (months <= 18) weeks = 4;
      else if (months <= 36) weeks = 6;
      else weeks = 8;

      // Gunluk ucret = aylik brut / 30, haftalik = gunluk * 7, ihbar = haftalik * hafta
      var daily = salary / 30;
      var noticeGross = daily * 7 * weeks;
      var tax = noticeGross * 0.15; // gelir vergisi stopaji
      var stampDuty = noticeGross * 0.00759;
      var noticeNet = noticeGross - tax - stampDuty;

      var formatCurrency = function (val) {
        var locale = lang === 'en' ? 'en-GB' : lang === 'de' ? 'de-DE' : lang === 'ar' ? 'ar' : 'tr-TR';
        return new Intl.NumberFormat(locale, { style: 'currency', currency: 'TRY', minimumFractionDigits: 2 }).format(val);
      };

      var periodLabel = weeks + ' ' + messages.weekLabel + ' (' + (months < 6 ? messages.periodShort : months <= 18 ? messages.periodMid : months <= 36 ? messages.periodLong : messages.periodMax) + ')';

      var resultData = [
        [messages.service, months + ' ' + messages.monthLabel],
        [messages.period, periodLabel],
        [messages.daily, formatCurrency(daily)],
        [messages.gross, formatCurrency(noticeGross)],
        [messages.tax, '-' + formatCurrency(tax)],
        [messages.stamp, '-' + formatCurrency(stampDuty)],
        [messages.net, formatCurrency(noticeNet)]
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

      var note = doc.createElement('p');
      note.className = 'calc-note';
      note.textContent = messages.disclaimer;
      result.appendChild(note);
    });
  } catch (error) {
    var fail = doc.getElementById('calculator-config-error');
    if (fail) fail.hidden = false;
    console.error('Notice pay calculator configuration is invalid.', error);
  }
})(window, document);
