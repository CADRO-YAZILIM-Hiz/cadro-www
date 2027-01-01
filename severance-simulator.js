/* Isten Cikarma Tazminati Simulatoru — kidem + ihbar + yillik izin.
   Viral amacli; calisanlar kendi haklarini merak eder. */
(function (win, doc) {
  'use strict';
  var config = doc.getElementById('severance-sim-config');
  if (!config) return;
  try {
    var settings = JSON.parse(config.textContent);
    var form = doc.getElementById('simulator-form');
    if (!form) throw new Error('Simulator form missing.');

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var lang = doc.documentElement.lang || 'tr';
      var messages = settings.messages[lang] || settings.messages.tr;

      var salary = Number(doc.getElementById('sim-salary').value);
      var months = Number(doc.getElementById('sim-months').value);
      var periodKey = doc.getElementById('sim-period').value;
      var result = doc.getElementById('result');
      var resultSection = doc.getElementById('result-section');

      var errors = [];
      if (!Number.isFinite(salary) || salary <= 0) errors.push(messages.salaryErr);
      if (!Number.isFinite(months) || months < 0 || months > 600) errors.push(messages.monthsErr);

      result.replaceChildren();
      resultSection.hidden = false;

      if (errors.length) {
        var error = doc.createElement('p');
        error.className = 'calc-warning';
        error.setAttribute('role', 'alert');
        error.textContent = errors.join(' ');
        result.appendChild(error);
        return;
      }

      var formatCurrency = function (val) {
        var locale = lang === 'en' ? 'en-GB' : lang === 'de' ? 'de-DE' : lang === 'ar' ? 'ar' : 'tr-TR';
        return new Intl.NumberFormat(locale, { style: 'currency', currency: 'TRY', minimumFractionDigits: 2 }).format(val);
      };

      // --- KIDEM TAZMINATI ---
      var ceiling = settings.periods[periodKey] ? settings.periods[periodKey].ceiling : 73729.87;
      var periodLabel = settings.periods[periodKey] ? settings.periods[periodKey].label : periodKey;
      var years = Math.floor(months / 12);
      var remainingMonths = months % 12;
      var base = Math.min(salary, ceiling);
      var grossSeverance = base * (years * 365 + remainingMonths * 30) / 365;
      var stampTax = grossSeverance * 0.00759;
      var netSeverance = grossSeverance - stampTax;
      var hasCapped = salary > ceiling;

      // --- IHBAR TAZMINATI ---
      var noticeWeeks = 0;
      if (months < 6) noticeWeeks = 2;
      else if (months <= 18) noticeWeeks = 4;
      else if (months <= 36) noticeWeeks = 6;
      else noticeWeeks = 8;
      var dailyWage = salary / 30;
      var grossNotice = dailyWage * 7 * noticeWeeks;
      var incomeTax = grossNotice * 0.15;
      var stampNotice = grossNotice * 0.00759;
      var netNotice = grossNotice - incomeTax - stampNotice;

      // --- YILLIK IZIN ---
      var yearsOnly = Math.floor(months / 12);
      var leaveDays = 0;
      if (yearsOnly >= 1 && yearsOnly <= 5) leaveDays = 14;
      else if (yearsOnly >= 6 && yearsOnly <= 14) leaveDays = 20;
      else if (yearsOnly >= 15) leaveDays = 26;
      var dailyLeavePay = salary / 30;
      var grossLeave = dailyLeavePay * leaveDays;
      var taxLeave = grossLeave * 0.15;
      var stampLeave = grossLeave * 0.00759;
      var netLeave = grossLeave - taxLeave - stampLeave;

      // --- TOPLAM ---
      var totalGross = grossSeverance + grossNotice + grossLeave;
      var totalNet = netSeverance + netNotice + netLeave;

      // Service info
      var serviceStr = years + ' ' + messages.year + (remainingMonths > 0 ? ' ' + remainingMonths + ' ' + messages.month : '');

      var buildSection = function (title, items, total, isTotal) {
        var div = doc.createElement('div');
        div.className = 'result-block';
        var h3 = doc.createElement('h3');
        h3.textContent = title;
        div.appendChild(h3);
        items.forEach(function (item) {
          var row = doc.createElement('div');
          row.className = 'calc-result-row';
          var label = doc.createElement('span');
          label.textContent = item[0];
          var value = doc.createElement('strong');
          value.textContent = typeof item[1] === 'number' ? formatCurrency(item[1]) : item[1];
          if (item[2] === 'net') value.className = 'highlight';
          if (item[2] === 'deduction') value.style.color = '#f87171';
          row.append(label, value);
          div.appendChild(row);
        });
        if (total !== null) {
          var totalRow = doc.createElement('div');
          totalRow.className = 'result-total';
          var tLabel = doc.createElement('span');
          tLabel.className = 't-label';
          tLabel.textContent = messages.total;
          var tVal = doc.createElement('span');
          tVal.className = isTotal ? 't-val-grand' : 't-val';
          tVal.textContent = formatCurrency(total);
          if (isTotal) {
            var perYear = doc.createElement('div');
            perYear.className = 'per-year';
            perYear.textContent = messages.perYear + ': ' + formatCurrency(total / (years || 1));
            totalRow.append(tLabel, tVal, perYear);
          } else {
            totalRow.append(tLabel, tVal);
          }
          div.appendChild(totalRow);
        }
        return div;
      };

      // Kidem section
      var kidemItems = [
        [messages.service, serviceStr],
        [messages.monthlyGross, salary],
        [messages.periodLabel, periodLabel.replace('–', '-')],
        [messages.baseWage, base],
        [messages.grossSeverance, grossSeverance],
        [messages.stampDuty, stampTax, 'deduction'],
        [messages.netSeverance, netSeverance, 'net']
      ];

      // Ihbar section
      var ihbarItems = [
        [messages.noticePeriod, noticeWeeks + ' ' + messages.weeks],
        [messages.dailyWage, dailyWage],
        [messages.grossNotice, grossNotice],
        [messages.incomeTaxLabel, incomeTax, 'deduction'],
        [messages.stampNoticeLabel, stampNotice, 'deduction'],
        [messages.netNotice, netNotice, 'net']
      ];

      // Izin section
      var izinItems = [
        [messages.leaveDays, leaveDays + ' ' + messages.days],
        [messages.dailyLeaveWage, dailyLeavePay],
        [messages.grossLeave, grossLeave],
        [messages.incomeTaxLabel, taxLeave, 'deduction'],
        [messages.stampLeaveLabel, stampLeave, 'deduction'],
        [messages.netLeave, netLeave, 'net']
      ];

      result.appendChild(buildSection(messages.severanceTitle, kidemItems, netSeverance, false));
      result.appendChild(buildSection(messages.noticeTitle, ihbarItems, netNotice, false));
      result.appendChild(buildSection(messages.leaveTitle, izinItems, netLeave, false));

      // Grand total
      var grandDiv = doc.createElement('div');
      grandDiv.className = 'grand-total';
      var gLabel = doc.createElement('span');
      gLabel.className = 'grand-label';
      gLabel.textContent = messages.grandTotal;
      var gVal = doc.createElement('span');
      gVal.className = 'grand-value';
      gVal.textContent = formatCurrency(totalNet);
      grandDiv.append(gLabel, gVal);
      result.appendChild(grandDiv);

      // Disclaimer
      var disclaimer = doc.createElement('p');
      disclaimer.className = 'calc-note';
      disclaimer.textContent = messages.disclaimer;
      result.appendChild(disclaimer);

      if (hasCapped) {
        var capWarn = doc.createElement('p');
        capWarn.className = 'calc-warning';
        capWarn.textContent = messages.cappedWarn;
        result.appendChild(capWarn);
      }

      // Share section
      var shareDiv = doc.createElement('div');
      shareDiv.className = 'share-section';
      var shareText = doc.createElement('p');
      shareText.textContent = messages.sharePrompt;
      shareText.style.fontWeight = '700';
      shareText.style.marginBottom = '12px';
      shareDiv.appendChild(shareText);

      var shareUrl = win.location.href;
      var shareMsg = encodeURIComponent(messages.shareText.replace('{amount}', formatCurrency(totalNet)).replace('{months}', months));
      var encodedUrl = encodeURIComponent(shareUrl);
      
      var buttons = [
        { label: 'WhatsApp', href: 'https://wa.me/?text=' + shareMsg + '%20' + encodedUrl, cls: 'share-wa' },
        { label: 'LinkedIn', href: 'https://www.linkedin.com/sharing/share-offsite/?url=' + encodedUrl, cls: 'share-li' },
        { label: 'Twitter/X', href: 'https://twitter.com/intent/tweet?text=' + shareMsg + '&url=' + encodedUrl, cls: 'share-tw' }
      ];
      
      buttons.forEach(function (btn) {
        var a = doc.createElement('a');
        a.href = btn.href;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        a.className = 'share-btn ' + btn.cls;
        a.textContent = btn.label;
        shareDiv.appendChild(a);
      });
      result.appendChild(shareDiv);
    });
  } catch (error) {
    var fail = doc.getElementById('calculator-config-error');
    if (fail) fail.hidden = false;
    console.error('Severance simulator config error.', error);
  }
})(window, document);
