(function () {
  const screenContainer = document.getElementById('screenContainer');
  const progressBar = document.getElementById('progressBar');
  const stepIndicator = document.getElementById('stepIndicator');
  const navFooter = document.getElementById('navFooter');
  const btnBack = document.getElementById('btnBack');

  const initialState = () => ({
    perfil: '',
    nome_completo: '',
    nome_artistico: '',
    whatsapp: '',
    email: '',
    instagram: '',
    area_cultural: [],
    area_cultural_outro: '',
    gargalos: [],
    gargalos_outro: '',
    objetivo_12_meses: '',
    frente_gaiola: [],
    quer_reuniao: '',
    preferencias_publico: [],
    preferencias_publico_outro: '',
    profissao: '',
    profissao_outro: '',
    empresa_nome: '',
    empresa_segmento: '',
    declara_ir: '',
    interesse_incentivo: '',
    quer_agenda: '',
  });

  let state = initialState();
  let historyStack = [];
  let currentScreen = 'T0';
  let isSubmitting = false;

  const PROGRESS_MAP = {
    T0: 0,
    T1: 12,
    A1: 24,
    A2: 36,
    A3: 50,
    A4: 64,
    A5: 78,
    A6: 90,
    A7: 96,
    P1: 24,
    P2: 36,
    P3: 48,
    P4: 60,
    P5: 72,
    P6: 84,
    P7: 92,
    P8: 97,
    FINAL: 100,
  };

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function maskPhone(value) {
    const digits = value.replace(/\D/g, '').slice(0, 11);
    if (digits.length <= 2) return digits.length ? `(${digits}` : '';
    if (digits.length <= 7) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
  }

  function bindPhoneMask(input) {
    if (!input) return;
    input.addEventListener('input', (e) => {
      e.target.value = maskPhone(e.target.value);
    });
  }

  function goTo(nextScreen) {
    if (currentScreen !== nextScreen) {
      historyStack.push(currentScreen);
      currentScreen = nextScreen;
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  btnBack.addEventListener('click', () => {
    if (historyStack.length > 0 && !isSubmitting) {
      currentScreen = historyStack.pop();
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  });

  async function submitLead() {
    if (isSubmitting) return;
    isSubmitting = true;
    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(state),
      });
      if (!res.ok) throw new Error('Falha ao salvar');
      historyStack = [];
      currentScreen = 'FINAL';
      render();
    } catch (err) {
      alert('Ops! Não conseguimos enviar sua resposta agora. Tente novamente.');
    } finally {
      isSubmitting = false;
    }
  }

  function renderCard({ title, subtitle, selected, onClickAttr = '' }) {
    return `
      <button type="button" ${onClickAttr} class="option-card group relative w-full text-left p-4 sm:p-5 rounded-2xl border transition-all duration-200 flex items-start justify-between gap-3 ${
        selected
          ? 'bg-accent/10 border-accent shadow-[0_0_20px_rgba(245,197,24,0.12)]'
          : 'bg-surface border-white/10 hover:border-white/25 hover:bg-surfaceHover'
      }">
        <div class="min-w-0">
          <div class="text-base sm:text-lg font-bold ${selected ? 'text-accent' : 'text-zinc-100'} leading-snug">${escapeHtml(title)}</div>
          ${subtitle ? `<div class="text-xs sm:text-sm text-zinc-400 mt-1 leading-relaxed">${escapeHtml(subtitle)}</div>` : ''}
        </div>
        <div class="w-6 h-6 rounded-full shrink-0 flex items-center justify-center border transition-colors mt-0.5 ${
          selected ? 'bg-accent border-accent text-black' : 'border-zinc-600 text-transparent group-hover:border-zinc-400'
        }">
          <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="3" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"/></svg>
        </div>
      </button>
    `;
  }

  function render() {
    const pct = PROGRESS_MAP[currentScreen] ?? 0;
    progressBar.style.width = `${pct}%`;

    if (currentScreen === 'T0' || currentScreen === 'FINAL') {
      navFooter.classList.add('hidden');
    } else {
      navFooter.classList.remove('hidden');
    }

    if (currentScreen === 'T0') {
      stepIndicator.textContent = 'Feiralab • Uberaba';
      screenContainer.innerHTML = `
        <div class="fade-slide-enter text-center sm:text-left py-6">
          <span class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent/15 border border-accent/30 text-accent text-xs font-bold uppercase tracking-widest mb-5">
            Feiralab • Uberaba/MG
          </span>
          <h1 class="text-4xl sm:text-6xl font-extrabold tracking-tight text-white mb-4">
            Conexão <span class="text-accent">Gaiola</span>
          </h1>
          <p class="text-base sm:text-xl text-zinc-300 italic max-w-xl leading-relaxed mb-8 mx-auto sm:mx-0">
            Leva menos de 1 minuto. Conta pra gente quem você é e como podemos fortalecer a cultura juntos.
          </p>
          <button id="btnStart" type="button" class="w-full sm:w-auto inline-flex items-center justify-center gap-3 px-8 py-4 rounded-2xl bg-accent hover:bg-accentHover text-black font-extrabold text-lg transition-all shadow-lg shadow-accent/20 active:scale-[0.98]">
            Começar
            <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6"/></svg>
          </button>
        </div>
      `;
      document.getElementById('btnStart').addEventListener('click', () => goTo('T1'));
      return;
    }

    if (currentScreen === 'T1') {
      stepIndicator.textContent = 'Identificação';
      screenContainer.innerHTML = `
        <div class="fade-slide-enter">
          <h2 class="text-2xl sm:text-3xl font-extrabold text-white mb-1">Quem é você?</h2>
          <p class="text-sm text-zinc-400 italic mb-6">(Selecione uma opção)</p>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            ${renderCard({
              title: 'Artista',
              subtitle: 'Músico, ator, produtor, visual, cultura popular, etc.',
              selected: state.perfil === 'Artista',
              onClickAttr: 'data-choice="Artista"',
            })}
            ${renderCard({
              title: 'Público',
              subtitle: 'Curto eventos, cultura ou tenho interesse em apoiar',
              selected: state.perfil === 'Público',
              onClickAttr: 'data-choice="Público"',
            })}
          </div>
        </div>
      `;
      screenContainer.querySelectorAll('[data-choice]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const choice = btn.getAttribute('data-choice');
          state.perfil = choice;
          goTo(choice === 'Artista' ? 'A1' : 'P1');
        });
      });
      return;
    }

    // ================= TRILHA ARTISTA =================
    if (currentScreen === 'A1') {
      stepIndicator.textContent = 'Artista • 1 de 6';
      screenContainer.innerHTML = `
        <div class="fade-slide-enter">
          <h2 class="text-2xl sm:text-3xl font-extrabold text-white mb-1">Qual é o seu nome artístico?</h2>
          <p class="text-sm text-zinc-400 italic mb-6">(Pode ser seu nome solo, banda, grupo ou coletivo)</p>
          <form id="formA1" class="space-y-5">
            <input id="inputNomeArtistico" type="text" required value="${escapeHtml(state.nome_artistico)}" placeholder="Digite aqui..." class="w-full px-5 py-4 rounded-2xl bg-surface border border-white/15 focus:border-accent focus:outline-none text-lg text-white placeholder-zinc-500" autofocus />
            <button type="submit" class="w-full sm:w-auto px-8 py-4 rounded-2xl bg-accent hover:bg-accentHover text-black font-extrabold text-base transition-all active:scale-[0.98]">
              Continuar
            </button>
          </form>
        </div>
      `;
      document.getElementById('formA1').addEventListener('submit', (e) => {
        e.preventDefault();
        const val = document.getElementById('inputNomeArtistico').value.trim();
        if (!val) return;
        state.nome_artistico = val;
        goTo('A2');
      });
      return;
    }

    if (currentScreen === 'A2') {
      stepIndicator.textContent = 'Artista • 2 de 6';
      const options = [
        { title: 'Música' },
        { title: 'Audiovisual / Cinema / Fotografia' },
        { title: 'Artes Cênicas', subtitle: 'Teatro, dança, circo' },
        { title: 'Cultura Popular / Patrimônio' },
        { title: 'Artes Visuais / Design / Ilustração' },
        { title: 'Produção Cultural / Técnica' },
        { title: 'Outro', subtitle: 'Especifique sua área' },
      ];
      const hasOutro = state.area_cultural.includes('Outro');
      screenContainer.innerHTML = `
        <div class="fade-slide-enter">
          <h2 class="text-2xl sm:text-3xl font-extrabold text-white mb-1">Qual é a sua principal área de atuação cultural?</h2>
          <p class="text-sm text-zinc-400 italic mb-6">(Você pode selecionar mais de uma opção)</p>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
            ${options
              .map((opt) =>
                renderCard({
                  title: opt.title,
                  subtitle: opt.subtitle,
                  selected: state.area_cultural.includes(opt.title),
                  onClickAttr: `data-opt="${escapeHtml(opt.title)}"`,
                })
              )
              .join('')}
          </div>
          <div id="outroBoxA2" class="${hasOutro ? '' : 'hidden'} mb-5">
            <input id="inputOutroA2" type="text" value="${escapeHtml(state.area_cultural_outro)}" placeholder="Qual outra área cultural?" class="w-full px-4 py-3.5 rounded-xl bg-surface border border-accent/50 focus:border-accent focus:outline-none text-white placeholder-zinc-500" />
          </div>
          <button id="btnNextA2" type="button" class="w-full sm:w-auto px-8 py-4 rounded-2xl bg-accent hover:bg-accentHover text-black font-extrabold text-base transition-all disabled:opacity-40">
            Continuar
          </button>
        </div>
      `;
      screenContainer.querySelectorAll('[data-opt]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const val = btn.getAttribute('data-opt');
          if (state.area_cultural.includes(val)) {
            state.area_cultural = state.area_cultural.filter((i) => i !== val);
          } else {
            state.area_cultural.push(val);
          }
          if (val === 'Outro') {
            const box = document.getElementById('outroBoxA2');
            if (state.area_cultural.includes('Outro')) box.classList.remove('hidden');
            else box.classList.add('hidden');
          }
          render();
        });
      });
      document.getElementById('btnNextA2').addEventListener('click', () => {
        if (state.area_cultural.length === 0) {
          alert('Selecione pelo menos uma opção.');
          return;
        }
        const outroInput = document.getElementById('inputOutroA2');
        state.area_cultural_outro = state.area_cultural.includes('Outro') && outroInput ? outroInput.value.trim() : '';
        goTo('A3');
      });
      return;
    }

    if (currentScreen === 'A3') {
      stepIndicator.textContent = 'Artista • 3 de 6';
      const options = [
        { title: 'Falta de grana para gravar, produzir ou circular' },
        { title: 'Burocracia e escrita de editais', subtitle: 'PNAB, FEC, Rouanet' },
        { title: 'Gestão, venda de shows e divulgação' },
        { title: 'Estrutura', subtitle: 'estúdio, clipe, identidade visual' },
        { title: 'Conexão e oportunidades para tocar/expor na região' },
        { title: 'Outro', subtitle: 'Conte qual é a dificuldade' },
      ];
      const hasOutro = state.gargalos.includes('Outro');
      screenContainer.innerHTML = `
        <div class="fade-slide-enter">
          <h2 class="text-2xl sm:text-3xl font-extrabold text-white mb-1">Qual é o seu maior gargalo ou dificuldade hoje na carreira?</h2>
          <p class="text-sm text-zinc-400 italic mb-6">(Selecione até 2 opções que mais fazem sentido agora)</p>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
            ${options
              .map((opt) =>
                renderCard({
                  title: opt.title,
                  subtitle: opt.subtitle,
                  selected: state.gargalos.includes(opt.title),
                  onClickAttr: `data-opt="${escapeHtml(opt.title)}"`,
                })
              )
              .join('')}
          </div>
          <div id="outroBoxA3" class="${hasOutro ? '' : 'hidden'} mb-5">
            <input id="inputOutroA3" type="text" value="${escapeHtml(state.gargalos_outro)}" placeholder="Qual outro gargalo?" class="w-full px-4 py-3.5 rounded-xl bg-surface border border-accent/50 focus:border-accent focus:outline-none text-white placeholder-zinc-500" />
          </div>
          <button id="btnNextA3" type="button" class="w-full sm:w-auto px-8 py-4 rounded-2xl bg-accent hover:bg-accentHover text-black font-extrabold text-base transition-all">
            Continuar
          </button>
        </div>
      `;
      screenContainer.querySelectorAll('[data-opt]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const val = btn.getAttribute('data-opt');
          if (state.gargalos.includes(val)) {
            state.gargalos = state.gargalos.filter((i) => i !== val);
          } else {
            if (state.gargalos.length >= 2) {
              state.gargalos.shift();
            }
            state.gargalos.push(val);
          }
          render();
        });
      });
      document.getElementById('btnNextA3').addEventListener('click', () => {
        if (state.gargalos.length === 0) {
          alert('Selecione pelo menos 1 opção (até 2).');
          return;
        }
        const outroInput = document.getElementById('inputOutroA3');
        state.gargalos_outro = state.gargalos.includes('Outro') && outroInput ? outroInput.value.trim() : '';
        goTo('A4');
      });
      return;
    }

    if (currentScreen === 'A4') {
      stepIndicator.textContent = 'Artista • 4 de 6';
      screenContainer.innerHTML = `
        <div class="fade-slide-enter">
          <h2 class="text-2xl sm:text-3xl font-extrabold text-white mb-1">Onde você quer chegar nos próximos 12 meses?</h2>
          <p class="text-sm text-zinc-400 italic mb-6">(Escreva livremente qual é o seu principal objetivo ou sonho para o próximo ano)</p>
          <form id="formA4" class="space-y-5">
            <textarea id="inputObjetivo" rows="4" required placeholder="Conte pra gente seus planos..." class="w-full px-5 py-4 rounded-2xl bg-surface border border-white/15 focus:border-accent focus:outline-none text-base text-white placeholder-zinc-500 resize-none">${escapeHtml(state.objetivo_12_meses)}</textarea>
            <button type="submit" class="w-full sm:w-auto px-8 py-4 rounded-2xl bg-accent hover:bg-accentHover text-black font-extrabold text-base transition-all">
              Continuar
            </button>
          </form>
        </div>
      `;
      document.getElementById('formA4').addEventListener('submit', (e) => {
        e.preventDefault();
        const val = document.getElementById('inputObjetivo').value.trim();
        if (!val) return;
        state.objetivo_12_meses = val;
        goTo('A5');
      });
      return;
    }

    if (currentScreen === 'A5') {
      stepIndicator.textContent = 'Artista • 5 de 6';
      const options = [
        { title: 'Gaiola Cultural', subtitle: 'Escrita, gestão e prestação de contas de editais culturais' },
        { title: 'Gaiola Records', subtitle: 'Selo, gravação, distribuição digital e agenciamento de shows' },
        { title: 'As duas', subtitle: 'Quero apoio tanto em editais quanto na carreira/selo' },
      ];
      screenContainer.innerHTML = `
        <div class="fade-slide-enter">
          <h2 class="text-2xl sm:text-3xl font-extrabold text-white mb-1">Como a Gaiola pode te ajudar?</h2>
          <p class="text-sm text-zinc-400 italic mb-6">(Você pode selecionar mais de uma frente)</p>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
            ${options
              .map((opt) =>
                renderCard({
                  title: opt.title,
                  subtitle: opt.subtitle,
                  selected: state.frente_gaiola.includes(opt.title),
                  onClickAttr: `data-opt="${escapeHtml(opt.title)}"`,
                })
              )
              .join('')}
          </div>
          <button id="btnNextA5" type="button" class="w-full sm:w-auto px-8 py-4 rounded-2xl bg-accent hover:bg-accentHover text-black font-extrabold text-base transition-all">
            Continuar
          </button>
        </div>
      `;
      screenContainer.querySelectorAll('[data-opt]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const val = btn.getAttribute('data-opt');
          if (state.frente_gaiola.includes(val)) {
            state.frente_gaiola = state.frente_gaiola.filter((i) => i !== val);
          } else {
            state.frente_gaiola.push(val);
          }
          render();
        });
      });
      document.getElementById('btnNextA5').addEventListener('click', () => {
        if (state.frente_gaiola.length === 0) {
          alert('Selecione pelo menos uma frente.');
          return;
        }
        goTo('A6');
      });
      return;
    }

    if (currentScreen === 'A6') {
      stepIndicator.textContent = 'Artista • 6 de 6';
      screenContainer.innerHTML = `
        <div class="fade-slide-enter">
          <h2 class="text-2xl sm:text-3xl font-extrabold text-white mb-1">Quer saber mais sobre como a Gaiola pode impulsionar seu trabalho?</h2>
          <p class="text-sm text-zinc-400 italic mb-6">(Selecione uma opção)</p>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            ${renderCard({
              title: 'Sim, quero agendar uma reunião',
              selected: state.quer_reuniao === 'Sim, quero agendar uma reunião',
              onClickAttr: 'data-choice="Sim, quero agendar uma reunião"',
            })}
            ${renderCard({
              title: 'Não, muito obrigado',
              selected: state.quer_reuniao === 'Não, muito obrigado',
              onClickAttr: 'data-choice="Não, muito obrigado"',
            })}
          </div>
        </div>
      `;
      screenContainer.querySelectorAll('[data-choice]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const choice = btn.getAttribute('data-choice');
          state.quer_reuniao = choice;
          if (choice.startsWith('Sim')) {
            goTo('A7');
          } else {
            submitLead();
          }
        });
      });
      return;
    }

    if (currentScreen === 'A7') {
      stepIndicator.textContent = 'Contato do Artista';
      screenContainer.innerHTML = `
        <div class="fade-slide-enter">
          <h2 class="text-2xl sm:text-3xl font-extrabold text-white mb-1">Perfeito! Deixa seu contato para a nossa equipe te chamar:</h2>
          <p class="text-sm text-zinc-400 italic mb-6">(Preencha seus dados para agendarmos nossa conversa)</p>
          <form id="formA7" class="space-y-4">
            <div>
              <label class="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">Nome completo *</label>
              <input id="a7Nome" type="text" required value="${escapeHtml(state.nome_completo)}" placeholder="Seu nome completo" class="w-full px-4 py-3.5 rounded-xl bg-surface border border-white/15 focus:border-accent focus:outline-none text-white" />
            </div>
            <div>
              <label class="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">Telefone / WhatsApp *</label>
              <input id="a7Whats" type="tel" required value="${escapeHtml(state.whatsapp)}" placeholder="(00) 00000-0000" class="w-full px-4 py-3.5 rounded-xl bg-surface border border-white/15 focus:border-accent focus:outline-none text-white" />
            </div>
            <div>
              <label class="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">E-mail *</label>
              <input id="a7Email" type="email" required value="${escapeHtml(state.email)}" placeholder="seu@email.com" class="w-full px-4 py-3.5 rounded-xl bg-surface border border-white/15 focus:border-accent focus:outline-none text-white" />
            </div>
            <div>
              <label class="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">Instagram ou outra rede social *</label>
              <input id="a7Insta" type="text" required value="${escapeHtml(state.instagram)}" placeholder="@seuinstagram" class="w-full px-4 py-3.5 rounded-xl bg-surface border border-white/15 focus:border-accent focus:outline-none text-white" />
            </div>
            <button type="submit" class="w-full sm:w-auto px-8 py-4 rounded-2xl bg-accent hover:bg-accentHover text-black font-extrabold text-base transition-all mt-2">
              Finalizar e Enviar
            </button>
          </form>
        </div>
      `;
      bindPhoneMask(document.getElementById('a7Whats'));
      document.getElementById('formA7').addEventListener('submit', (e) => {
        e.preventDefault();
        state.nome_completo = document.getElementById('a7Nome').value.trim();
        state.whatsapp = document.getElementById('a7Whats').value.trim();
        state.email = document.getElementById('a7Email').value.trim();
        state.instagram = document.getElementById('a7Insta').value.trim();
        submitLead();
      });
      return;
    }

    // ================= TRILHA PÚBLICO =================
    if (currentScreen === 'P1') {
      stepIndicator.textContent = 'Público • Consumo Cultural';
      const options = [
        'Shows e festivais de música',
        'Batalhas de rima e hip-hop',
        'Espetáculos de teatro, dança e cinema',
        'Festas tradicionais, rodas culturais e feiras criativas',
        'Oficinas e workshops formativos',
        'Outro',
      ];
      const hasOutro = state.preferencias_publico.includes('Outro');
      screenContainer.innerHTML = `
        <div class="fade-slide-enter">
          <h2 class="text-2xl sm:text-3xl font-extrabold text-white mb-1">O que você mais gosta de consumir e frequentar em Uberaba?</h2>
          <p class="text-sm text-zinc-400 italic mb-6">(Você pode selecionar mais de uma opção)</p>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
            ${options
              .map((opt) =>
                renderCard({
                  title: opt,
                  selected: state.preferencias_publico.includes(opt),
                  onClickAttr: `data-opt="${escapeHtml(opt)}"`,
                })
              )
              .join('')}
          </div>
          <div id="outroBoxP1" class="${hasOutro ? '' : 'hidden'} mb-5">
            <input id="inputOutroP1" type="text" value="${escapeHtml(state.preferencias_publico_outro)}" placeholder="O que mais você curte?" class="w-full px-4 py-3.5 rounded-xl bg-surface border border-accent/50 focus:border-accent focus:outline-none text-white placeholder-zinc-500" />
          </div>
          <button id="btnNextP1" type="button" class="w-full sm:w-auto px-8 py-4 rounded-2xl bg-accent hover:bg-accentHover text-black font-extrabold text-base transition-all">
            Continuar
          </button>
        </div>
      `;
      screenContainer.querySelectorAll('[data-opt]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const val = btn.getAttribute('data-opt');
          if (state.preferencias_publico.includes(val)) {
            state.preferencias_publico = state.preferencias_publico.filter((i) => i !== val);
          } else {
            state.preferencias_publico.push(val);
          }
          render();
        });
      });
      document.getElementById('btnNextP1').addEventListener('click', () => {
        if (state.preferencias_publico.length === 0) {
          alert('Selecione pelo menos uma opção.');
          return;
        }
        const outroInput = document.getElementById('inputOutroP1');
        state.preferencias_publico_outro = state.preferencias_publico.includes('Outro') && outroInput ? outroInput.value.trim() : '';
        goTo('P2');
      });
      return;
    }

    if (currentScreen === 'P2') {
      stepIndicator.textContent = 'Público • Atuação';
      const options = [
        'CLT ou Servidor Público',
        'Empresário(a) / Sócio(a)',
        'Profissional Liberal / Autônomo(a)',
        'Estudante',
        'Outro',
      ];
      const isOutro = state.profissao === 'Outro';
      screenContainer.innerHTML = `
        <div class="fade-slide-enter">
          <h2 class="text-2xl sm:text-3xl font-extrabold text-white mb-1">Qual é a sua atuação profissional hoje?</h2>
          <p class="text-sm text-zinc-400 italic mb-6">(Selecione uma opção)</p>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
            ${options
              .map((opt) =>
                renderCard({
                  title: opt,
                  selected: state.profissao === opt,
                  onClickAttr: `data-choice="${escapeHtml(opt)}"`,
                })
              )
              .join('')}
          </div>
          <div id="outroBoxP2" class="${isOutro ? '' : 'hidden'} space-y-4">
            <input id="inputOutroP2" type="text" value="${escapeHtml(state.profissao_outro)}" placeholder="Qual sua atuação profissional?" class="w-full px-4 py-3.5 rounded-xl bg-surface border border-accent/50 focus:border-accent focus:outline-none text-white placeholder-zinc-500" />
            <button id="btnNextP2Outro" type="button" class="w-full sm:w-auto px-8 py-4 rounded-2xl bg-accent hover:bg-accentHover text-black font-extrabold text-base transition-all">
              Continuar
            </button>
          </div>
        </div>
      `;
      screenContainer.querySelectorAll('[data-choice]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const choice = btn.getAttribute('data-choice');
          state.profissao = choice;
          if (choice === 'Outro') {
            render();
            return;
          }
          if (choice === 'Empresário(a) / Sócio(a)') {
            goTo('P3');
          } else if (choice === 'Estudante') {
            goTo('P7');
          } else {
            goTo('P4');
          }
        });
      });
      const btnOutro = document.getElementById('btnNextP2Outro');
      if (btnOutro) {
        btnOutro.addEventListener('click', () => {
          state.profissao_outro = document.getElementById('inputOutroP2').value.trim();
          goTo('P4');
        });
      }
      return;
    }

    if (currentScreen === 'P3') {
      stepIndicator.textContent = 'Público • Empresa';
      screenContainer.innerHTML = `
        <div class="fade-slide-enter">
          <h2 class="text-2xl sm:text-3xl font-extrabold text-white mb-1">Conta um pouco sobre o seu negócio:</h2>
          <p class="text-sm text-zinc-400 italic mb-6">(Essas informações nos ajudam a pensar em parcerias e apoios culturais)</p>
          <form id="formP3" class="space-y-4">
            <div>
              <label class="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">Nome da empresa</label>
              <input id="p3Empresa" type="text" value="${escapeHtml(state.empresa_nome)}" placeholder="Ex: Café do Cerrado" class="w-full px-4 py-3.5 rounded-xl bg-surface border border-white/15 focus:border-accent focus:outline-none text-white" />
            </div>
            <div>
              <label class="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">Segmento de atuação</label>
              <input id="p3Segmento" type="text" value="${escapeHtml(state.empresa_segmento)}" placeholder="Ex: Alimentação, Tecnologia, Comércio..." class="w-full px-4 py-3.5 rounded-xl bg-surface border border-white/15 focus:border-accent focus:outline-none text-white" />
            </div>
            <button type="submit" class="w-full sm:w-auto px-8 py-4 rounded-2xl bg-accent hover:bg-accentHover text-black font-extrabold text-base transition-all mt-2">
              Continuar
            </button>
          </form>
        </div>
      `;
      document.getElementById('formP3').addEventListener('submit', (e) => {
        e.preventDefault();
        state.empresa_nome = document.getElementById('p3Empresa').value.trim();
        state.empresa_segmento = document.getElementById('p3Segmento').value.trim();
        goTo('P4');
      });
      return;
    }

    if (currentScreen === 'P4') {
      stepIndicator.textContent = 'Público • Imposto de Renda';
      const isEmpresario = state.profissao === 'Empresário(a) / Sócio(a)';
      const pergunta = isEmpresario
        ? 'A sua empresa é tributada no Lucro Real (ou paga ICMS em MG) ou você declara Imposto de Renda Pessoa Física?'
        : 'Você declara Imposto de Renda?';
      const options = ['Sim', 'Não declaro Imposto de Renda', 'Não sei / Não tenho certeza'];
      screenContainer.innerHTML = `
        <div class="fade-slide-enter">
          <h2 class="text-2xl sm:text-3xl font-extrabold text-white mb-1">${pergunta}</h2>
          <p class="text-sm text-zinc-400 italic mb-6">(Selecione uma opção)</p>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            ${options
              .map((opt) =>
                renderCard({
                  title: opt,
                  selected: state.declara_ir === opt,
                  onClickAttr: `data-choice="${escapeHtml(opt)}"`,
                })
              )
              .join('')}
          </div>
        </div>
      `;
      screenContainer.querySelectorAll('[data-choice]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const choice = btn.getAttribute('data-choice');
          state.declara_ir = choice;
          if (choice === 'Não declaro Imposto de Renda') {
            goTo('P7');
          } else {
            goTo('P5');
          }
        });
      });
      return;
    }

    if (currentScreen === 'P5') {
      stepIndicator.textContent = 'Público • Incentivo Fiscal';
      const options = [
        { title: 'Achei muito interessante, quero saber como funciona' },
        { title: 'Quero apoiar de outras formas', subtitle: 'Patrocínio direto, parcerias ou serviços' },
        { title: 'No momento quero apenas acompanhar a agenda' },
      ];
      screenContainer.innerHTML = `
        <div class="fade-slide-enter">
          <h2 class="text-xl sm:text-2xl font-extrabold text-white mb-1 leading-snug">
            Você sabia que pode direcionar parte do imposto que você já paga para projetos culturais aqui de Uberaba, com isenção fiscal (sem gastar nenhum dinheiro extra)?
          </h2>
          <p class="text-sm text-zinc-400 italic mb-6">(Selecione uma opção)</p>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            ${options
              .map((opt) =>
                renderCard({
                  title: opt.title,
                  subtitle: opt.subtitle,
                  selected: state.interesse_incentivo === opt.title,
                  onClickAttr: `data-choice="${escapeHtml(opt.title)}"`,
                })
              )
              .join('')}
          </div>
        </div>
      `;
      screenContainer.querySelectorAll('[data-choice]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const choice = btn.getAttribute('data-choice');
          state.interesse_incentivo = choice;
          if (choice === 'No momento quero apenas acompanhar a agenda') {
            goTo('P7');
          } else {
            goTo('P6');
          }
        });
      });
      return;
    }

    if (currentScreen === 'P6') {
      stepIndicator.textContent = 'Contato para Apoio';
      screenContainer.innerHTML = `
        <div class="fade-slide-enter">
          <h2 class="text-2xl sm:text-3xl font-extrabold text-white mb-1">Massa demais! Deixa seu contato para explicarmos como funciona:</h2>
          <p class="text-sm text-zinc-400 italic mb-6">(Nossa equipe entra em contato sem compromisso)</p>
          <form id="formP6" class="space-y-4">
            <div>
              <label class="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">Nome completo *</label>
              <input id="p6Nome" type="text" required value="${escapeHtml(state.nome_completo)}" placeholder="Seu nome completo" class="w-full px-4 py-3.5 rounded-xl bg-surface border border-white/15 focus:border-accent focus:outline-none text-white" />
            </div>
            <div>
              <label class="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">Telefone / WhatsApp *</label>
              <input id="p6Whats" type="tel" required value="${escapeHtml(state.whatsapp)}" placeholder="(00) 00000-0000" class="w-full px-4 py-3.5 rounded-xl bg-surface border border-white/15 focus:border-accent focus:outline-none text-white" />
            </div>
            <div>
              <label class="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">E-mail *</label>
              <input id="p6Email" type="email" required value="${escapeHtml(state.email)}" placeholder="seu@email.com" class="w-full px-4 py-3.5 rounded-xl bg-surface border border-white/15 focus:border-accent focus:outline-none text-white" />
            </div>
            <div>
              <label class="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">Instagram ou outra rede social (opcional)</label>
              <input id="p6Insta" type="text" value="${escapeHtml(state.instagram)}" placeholder="@seuinstagram" class="w-full px-4 py-3.5 rounded-xl bg-surface border border-white/15 focus:border-accent focus:outline-none text-white" />
            </div>
            <button type="submit" class="w-full sm:w-auto px-8 py-4 rounded-2xl bg-accent hover:bg-accentHover text-black font-extrabold text-base transition-all mt-2">
              Continuar
            </button>
          </form>
        </div>
      `;
      bindPhoneMask(document.getElementById('p6Whats'));
      document.getElementById('formP6').addEventListener('submit', (e) => {
        e.preventDefault();
        state.nome_completo = document.getElementById('p6Nome').value.trim();
        state.whatsapp = document.getElementById('p6Whats').value.trim();
        state.email = document.getElementById('p6Email').value.trim();
        state.instagram = document.getElementById('p6Insta').value.trim();
        goTo('P7');
      });
      return;
    }

    if (currentScreen === 'P7') {
      stepIndicator.textContent = 'Agenda & Eventos';
      screenContainer.innerHTML = `
        <div class="fade-slide-enter">
          <h2 class="text-2xl sm:text-3xl font-extrabold text-white mb-1">Quer receber notificações quando tiver show, lançamento ou evento da Gaiola?</h2>
          <p class="text-sm text-zinc-400 italic mb-6">(Enviamos apenas novidades e convites especiais, sem spam)</p>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            ${renderCard({
              title: 'Sim, quero receber!',
              selected: state.quer_agenda === 'Sim, quero receber!',
              onClickAttr: 'data-choice="Sim, quero receber!"',
            })}
            ${renderCard({
              title: 'Não, obrigado',
              selected: state.quer_agenda === 'Não, obrigado',
              onClickAttr: 'data-choice="Não, obrigado"',
            })}
          </div>
        </div>
      `;
      screenContainer.querySelectorAll('[data-choice]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const choice = btn.getAttribute('data-choice');
          state.quer_agenda = choice;
          if (choice === 'Sim, quero receber!') {
            const hasContact = Boolean(state.nome_completo && state.whatsapp);
            if (hasContact) {
              submitLead();
            } else {
              goTo('P8');
            }
          } else {
            submitLead();
          }
        });
      });
      return;
    }

    if (currentScreen === 'P8') {
      stepIndicator.textContent = 'Contato para Agenda';
      screenContainer.innerHTML = `
        <div class="fade-slide-enter">
          <h2 class="text-2xl sm:text-3xl font-extrabold text-white mb-1">Onde a gente te avisa dos próximos rolês?</h2>
          <p class="text-sm text-zinc-400 italic mb-6">(Deixe seu contato para entrar na nossa lista VIP de eventos)</p>
          <form id="formP8" class="space-y-4">
            <div>
              <label class="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">Nome completo *</label>
              <input id="p8Nome" type="text" required value="${escapeHtml(state.nome_completo)}" placeholder="Seu nome completo" class="w-full px-4 py-3.5 rounded-xl bg-surface border border-white/15 focus:border-accent focus:outline-none text-white" />
            </div>
            <div>
              <label class="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">Telefone / WhatsApp *</label>
              <input id="p8Whats" type="tel" required value="${escapeHtml(state.whatsapp)}" placeholder="(00) 00000-0000" class="w-full px-4 py-3.5 rounded-xl bg-surface border border-white/15 focus:border-accent focus:outline-none text-white" />
            </div>
            <div>
              <label class="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">E-mail (opcional)</label>
              <input id="p8Email" type="email" value="${escapeHtml(state.email)}" placeholder="seu@email.com" class="w-full px-4 py-3.5 rounded-xl bg-surface border border-white/15 focus:border-accent focus:outline-none text-white" />
            </div>
            <div>
              <label class="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">Instagram (opcional)</label>
              <input id="p8Insta" type="text" value="${escapeHtml(state.instagram)}" placeholder="@seuinstagram" class="w-full px-4 py-3.5 rounded-xl bg-surface border border-white/15 focus:border-accent focus:outline-none text-white" />
            </div>
            <button type="submit" class="w-full sm:w-auto px-8 py-4 rounded-2xl bg-accent hover:bg-accentHover text-black font-extrabold text-base transition-all mt-2">
              Finalizar e Enviar
            </button>
          </form>
        </div>
      `;
      bindPhoneMask(document.getElementById('p8Whats'));
      document.getElementById('formP8').addEventListener('submit', (e) => {
        e.preventDefault();
        state.nome_completo = document.getElementById('p8Nome').value.trim();
        state.whatsapp = document.getElementById('p8Whats').value.trim();
        state.email = document.getElementById('p8Email').value.trim();
        state.instagram = document.getElementById('p8Insta').value.trim();
        submitLead();
      });
      return;
    }

    if (currentScreen === 'FINAL') {
      stepIndicator.textContent = 'Concluído';
      screenContainer.innerHTML = `
        <div class="fade-slide-enter text-center py-8">
          <div class="w-16 h-16 rounded-2xl bg-accent/15 border border-accent/30 text-accent flex items-center justify-center mx-auto mb-6">
            <svg class="w-8 h-8" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"/></svg>
          </div>
          <h2 class="text-3xl sm:text-4xl font-extrabold text-white mb-3">Valeu por colar com a Gaiola! 🦅🎶</h2>
          <p class="text-base sm:text-lg text-zinc-300 max-w-lg mx-auto mb-8 leading-relaxed">
            Sua resposta foi registrada com sucesso. Nos vemos nos palcos, nos editais e nas ruas de Uberaba!
          </p>
          <div class="flex flex-wrap items-center justify-center gap-3 mb-10">
            <a href="https://instagram.com/gaiolarecords" target="_blank" rel="noopener noreferrer" class="px-4 py-2.5 rounded-xl bg-surface border border-white/10 hover:border-accent/50 text-xs sm:text-sm font-semibold text-zinc-300 hover:text-accent transition-colors">
              @gaiolarecords
            </a>
            <a href="https://instagram.com/gaiolacultural" target="_blank" rel="noopener noreferrer" class="px-4 py-2.5 rounded-xl bg-surface border border-white/10 hover:border-accent/50 text-xs sm:text-sm font-semibold text-zinc-300 hover:text-accent transition-colors">
              @gaiolacultural
            </a>
          </div>
          <button id="btnNewResponse" type="button" class="px-7 py-3.5 rounded-2xl bg-accent hover:bg-accentHover text-black font-extrabold text-sm sm:text-base transition-all">
            Nova resposta
          </button>
        </div>
      `;
      document.getElementById('btnNewResponse').addEventListener('click', () => {
        state = initialState();
        historyStack = [];
        currentScreen = 'T0';
        render();
      });
    }
  }

  render();
})();
