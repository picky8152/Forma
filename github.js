// Keep the GitHub user token in this dialog only.
function githubPublish() {
  const endpoint = 'https://forma-studio-jp-7kd9.primweaver8.chatgpt.site/api/github/device'
  const controller = new AbortController()
  const {signal} = controller
  let token, plan
  let saved = ''
  try { saved = localStorage.getItem('forma-github-client') || '' } catch {}
  show('GitHub に公開', `
    <div id="ghBody">
      <label for="ghClient">GitHub App の Client ID</label>
      <input id="ghClient" autocomplete="off" placeholder="Iv…" value="${esc(saved)}">
      <button class="primary" id="ghConnect">GitHub と連携</button>
      <details><summary>初回の設定</summary>
        <p>GitHub App を作成し、Homepage URL に https://ぴっきぃ.com/Forma/ を指定します。Device Flow を有効にし、Webhook をオフにしてください。</p>
        <p>Repository permissions は Contents を Read and write、Pages を Read-only にします。Install App で公開先のリポジトリを選択し、General の Client ID を上に入力します。</p>
        <a href="https://github.com/settings/apps/new" target="_blank" rel="noopener">GitHub App を作成 ↗</a>
      </details>
    </div>
    <div id="ghStatus" role="status"></div>
    <button id="ghEnd">閉じる</button>`)
  const body = el('ghBody'), status = el('ghStatus')
  const finish = () => {
    controller.abort()
    token = null
    plan = null
    body.replaceChildren()
  }
  dialog.addEventListener('close', finish, {once:true})
  el('ghEnd').onclick = () => dialog.close()

  function bind(id, action) {
    const button = el(id)
    button.onclick = async () => {
      button.disabled = true
      status.textContent = ''
      try { await action() }
      catch (error) {
        if (!signal.aborted) status.textContent = error.message
      } finally { button.disabled = false }
    }
  }
  async function device(client_id, device_code) {
    const result = await fetch(endpoint, {
      method:'POST', signal, credentials:'omit', body: JSON.stringify({client_id,device_code})
    })
    return result.json()
  }
  async function api(path, payload) {
    const result = await fetch('https://api.github.com' + path, {
      method: payload ? 'POST' : 'GET', signal, credentials:'omit', cache:'no-store',
      headers: {Authorization:'Bearer ' + token, Accept:'application/vnd.github+json'},
      body: payload ? JSON.stringify(payload) : undefined
    })
    if (result.status === 401) throw Error('認証が切れました。閉じて再接続してください。')
    if (result.status === 403) throw Error('GitHub App の権限とブランチの保護設定を確認してください。')
    if (result.status === 404 && path.endsWith('/pages')) {
      throw Error('Settings → Pages で公開ブランチを設定し、App に Pages の読み取り権限を許可してください。')
    }
    if (!result.ok) throw Error('GitHub 通信エラー（' + result.status + '）')
    return result.json()
  }
  async function allPages(path, field) {
    const items = []
    for (let page = 1; ; page++) {
      const data = await api(path + '?per_page=100&page=' + page)
      items.push(...data[field])
      if (items.length >= data.total_count || !data[field].length) return items
    }
  }
  bind('ghConnect', async () => {
    const client = el('ghClient').value.trim()
    if (!/^Iv[A-Za-z0-9.]{12,32}$/.test(client)) throw Error('GitHub App の Client ID を確認してください。')
    const auth = await device(client)
    if (['network','timeout','unexpected_response','unavailable'].includes(auth.error)) throw Error('GitHub に接続できません。時間をおいて再度お試しください。')
    if (!auth.device_code) throw Error('Client ID と GitHub App の Device Flow 設定を確認してください。')
    try { localStorage.setItem('forma-github-client', client) } catch {}
    body.innerHTML = '<p>次のコードを GitHub に入力し、アプリ名と権限を確認してください。</p><strong id="ghCode"></strong><a href="https://github.com/login/device" target="_blank" rel="noopener">GitHub で認証 ↗</a>'
    el('ghCode').textContent = auth.user_code
    status.textContent = '認証待ち…'
    const end = Date.now() + auth.expires_in * 1000
    let interval = Math.max(5, auth.interval || 5)
    while (!signal.aborted && Date.now() < end) {
      await new Promise(resolve => setTimeout(resolve, interval * 1000))
      if (signal.aborted) return
      const response = await device(client, auth.device_code)
      if (response.error === 'slow_down') { interval += 5; continue }
      if (response.error === 'authorization_pending') continue
      if (!response.access_token) throw Error('認証が終了しました。閉じて再接続してください。')
      token = response.access_token
      return repositories()
    }
    throw Error('コードの期限が切れました。閉じて再接続してください。')
  })

  async function repositories() {
    status.textContent = 'リポジトリを取得中…'
    body.replaceChildren()
    el('ghEnd').textContent = '接続を終了'
    const user = await api('/user')
    const installations = await allPages('/user/installations', 'installations')
    const names = []
    for (const install of installations) {
      const repos = await allPages('/user/installations/' + install.id + '/repositories', 'repositories')
      for (const repo of repos) if (!repo.archived) names.push(repo.full_name)
    }
    if (!names.length) throw Error('GitHub App の Install App でリポジトリを選択してください。')
    status.textContent = ''
    body.innerHTML = `<label for="ghRepo">${esc(user.login)} ・ 公開先</label>
      <select id="ghRepo"><option value="">リポジトリを選択</option></select>
      <label for="ghMessage">コミットメッセージ</label>
      <input id="ghMessage" value="Update site with Forma">
      <button id="ghReview" class="primary">公開内容を確認</button>
      <div id="ghReviewArea"></div>`
    for (const name of names.sort()) el('ghRepo').add(new Option(name,name))
    el('ghRepo').onchange = () => {
      plan = null
      el('ghReviewArea').replaceChildren()
      status.textContent = ''
    }
    bind('ghReview', review)
  }

  async function review() {
    const repo = el('ghRepo').value
    const area = el('ghReviewArea')
    area.replaceChildren()
    if (!repo) throw Error('リポジトリを選択してください。')
    el('ghRepo').disabled = true
    try {
      status.textContent = 'GitHub Pages の設定を確認中…'
      const base = '/repos/' + repo
      const pages = await api(base + '/pages')
      if (pages.build_type === 'workflow' || !pages.source?.branch || !['/','/docs'].includes(pages.source.path)) {
        throw Error('GitHub Pages の「Deploy from a branch」に対応しています。')
      }
      const branch = pages.source.branch
      const prefix = pages.source.path === '/docs' ? 'docs/' : ''
      const head = await api(base + '/commits/' + encodeURIComponent(branch))
      const entries = Object.entries(project.files)
      if (!entries.length || entries.some(([path]) => !valid(path) || /(^|\/)(\.git(hub)?|\.env[^/]*|\.openai)(\/|$)/i.test(path))) {
        throw Error('公開対象のパスを確認してください。.git、.github、.env、.openai は送信できません。')
      }
      if (entries.reduce((sum,[,bytes]) => sum + bytes.length,0) > 35000000) throw Error('一度に送信できる容量は35 MBまでです。')
      plan = {repo, branch, prefix, head:head.sha, entries, url:pages.html_url}
      status.textContent = ''
      area.innerHTML = `<strong>${esc(repo)} ・ ${esc(branch)} / ${esc(prefix)}</strong>
        <p>${entries.length} ファイルを追加または上書きします。他のファイルは残ります。公開先の閲覧者に内容が見えるようになります。</p>
        <details><summary>送信ファイル</summary><pre></pre></details>
        <button class="primary" id="ghCommit">コミットしてデプロイ</button>`
      area.querySelector('pre').textContent = entries.map(([path]) => prefix + path).join('\n')
      bind('ghCommit', commit)
    } finally { if (!signal.aborted) el('ghRepo').disabled = false }
  }

  function base64(bytes) {
    let binary = ''
    for (let offset = 0; offset < bytes.length; offset += 16384) {
      binary += String.fromCharCode(...bytes.subarray(offset,offset + 16384))
    }
    return btoa(binary)
  }
  async function commit() {
    const headline = el('ghMessage').value.trim()
    if (!headline) throw Error('コミットメッセージを入力してください。')
    const {repo, branch, prefix, head, entries, url} = plan
    const input = {
      branch: {repositoryNameWithOwner:repo, branchName:branch},
      expectedHeadOid: head, message: {headline},
      fileChanges: {additions: entries.map(([path,bytes]) => ({path:prefix + path, contents:base64(bytes)}))}
    }
    status.textContent = 'コミット中…'
    el('ghReviewArea').replaceChildren()
    el('ghReview').disabled = el('ghRepo').disabled = true
    try {
      const result = await api('/graphql', {
        query: 'mutation Publish($input:CreateCommitOnBranchInput!){createCommitOnBranch(input:$input){commit{oid}}}',
        variables:{input}
      })
      const sha = result.data?.createCommitOnBranch?.commit?.oid
      if (!sha) throw Error(result.errors?.[0]?.message || 'コミットを確認できません。公開内容を再確認してください。')
      body.replaceChildren()
      const link = document.createElement('a')
      link.href = 'https://github.com/' + repo + '/commit/' + sha
      link.target = '_blank'
      link.rel = 'noopener'
      link.textContent = 'コミット ' + sha.slice(0,7) + ' を確認 ↗'
      body.append(link)
      const actions = link.cloneNode()
      actions.href = 'https://github.com/' + repo + '/actions'
      actions.textContent = 'デプロイ状況を確認 ↗'
      body.append(actions)
      if (url?.startsWith('https://')) {
        const site = link.cloneNode()
        site.href = url
        site.textContent = '公開サイトを開く ↗'
        body.append(site)
      }
      status.textContent = 'コミット完了。GitHub Pages の公開処理には数分かかる場合があります。'
      plan = null
      token = null
      el('ghEnd').textContent = '閉じる'
    } finally {
      if (!signal.aborted && plan) el('ghReview').disabled = el('ghRepo').disabled = false
    }
  }
}
