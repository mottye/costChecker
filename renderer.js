// アカウント管理
let accounts = [];
let currentAccountId = null;

// OpenAI API設定
let openaiApiKey = null;
let isApiKeyVisible = false;

// LocalStorageからアカウント情報を読み込み
function loadAccounts() {
  const stored = localStorage.getItem('awsAccounts');
  if (stored) {
    accounts = JSON.parse(stored);
  }
  
  // アカウントが1つもない場合はデフォルトのモックアカウントを追加
  if (accounts.length === 0) {
    createDefaultMockAccounts();
  }
  
  updateAccountSelector();
}

// デフォルトのモックアカウントを作成
function createDefaultMockAccounts() {
  const defaultAccounts = [
    {
      id: Date.now().toString(),
      name: '本番環境',
      accountId: '123456789012',
      accessKeyId: 'AKIAIOSFODNN7EXAMPLE',
      secretAccessKey: 'wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY',
      region: 'ap-northeast-1'
    },
    {
      id: (Date.now() + 1).toString(),
      name: '開発環境',
      accountId: '987654321098',
      accessKeyId: 'AKIAI44QH8DHBEXAMPLE',
      secretAccessKey: 'je7MtGbClwBF/2Zp9Utk/h3yCo8nvbEXAMPLEKEY',
      region: 'ap-northeast-1'
    },
    {
      id: (Date.now() + 2).toString(),
      name: 'ステージング環境',
      accountId: '555666777888',
      accessKeyId: 'AKIAITESTACCOUNTEXAMPLE',
      secretAccessKey: 'test1234567890EXAMPLEKEY',
      region: 'us-east-1'
    }
  ];
  
  accounts = defaultAccounts;
  saveAccounts();
  console.log('デフォルトのモックアカウントを作成しました');
}

// OpenAI APIキーを読み込み
function loadApiKey() {
  const stored = localStorage.getItem('openaiApiKey');
  if (stored) {
    openaiApiKey = stored;
  }
  updateApiKeyDisplay();
}

// OpenAI APIキーを保存
function saveApiKey(key) {
  openaiApiKey = key;
  localStorage.setItem('openaiApiKey', key);
  updateApiKeyDisplay();
}

// LocalStorageにアカウント情報を保存
function saveAccounts() {
  localStorage.setItem('awsAccounts', JSON.stringify(accounts));
}

// アカウント選択ドロップダウンを更新
function updateAccountSelector() {
  const selector = document.getElementById('accountSelector');
  selector.innerHTML = '<option value="">アカウントを選択...</option>';
  
  accounts.forEach(account => {
    const option = document.createElement('option');
    option.value = account.id;
    option.textContent = `${account.name} (${account.accountId})`;
    selector.appendChild(option);
  });
  
  // 現在選択中のアカウントがあれば選択状態にする
  if (currentAccountId) {
    selector.value = currentAccountId;
  }
}

// ローディング表示/非表示
function showLoading() {
  const overlay = document.getElementById('loadingOverlay');
  if (overlay) {
    overlay.style.display = 'flex';
  }
}

function hideLoading() {
  const overlay = document.getElementById('loadingOverlay');
  if (overlay) {
    overlay.style.display = 'none';
  }
}

// アカウントが選択されたときの処理
document.addEventListener('DOMContentLoaded', () => {
  const selector = document.getElementById('accountSelector');
  selector.addEventListener('change', (e) => {
    currentAccountId = e.target.value;
    if (currentAccountId) {
      showLoading();
      // データ読み込みをシミュレート（実際のAPIコールでは時間がかかる）
      setTimeout(() => {
        refreshData();
        hideNoAccountMessage();
        hideLoading();
      }, 1000);
    }
  });
});

// アカウント管理モーダルを開く
function openAccountManager() {
  const modal = document.getElementById('accountModal');
  modal.style.display = 'block';
  updateAccountList();
}

// アカウント管理モーダルを閉じる
function closeAccountManager() {
  const modal = document.getElementById('accountModal');
  modal.style.display = 'none';
}

// アカウントリストを更新
function updateAccountList() {
  const listContainer = document.getElementById('accountList');
  
  if (accounts.length === 0) {
    listContainer.innerHTML = '<div class="empty-state">アカウントが登録されていません</div>';
    return;
  }
  
  listContainer.innerHTML = '';
  accounts.forEach(account => {
    const item = document.createElement('div');
    item.className = 'account-item';
    item.innerHTML = `
      <div class="account-info">
        <div class="account-name">${account.name}</div>
        <div class="account-id">アカウントID: ${account.accountId} | リージョン: ${account.region}</div>
      </div>
      <div class="account-actions">
        <button class="btn-small btn-delete" onclick="deleteAccount('${account.id}')">🗑️ 削除</button>
      </div>
    `;
    listContainer.appendChild(item);
  });
}

// アカウントを追加
document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('addAccountForm');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const account = {
      id: Date.now().toString(),
      name: document.getElementById('accountName').value,
      accountId: document.getElementById('accountId').value,
      accessKeyId: document.getElementById('accessKeyId').value,
      secretAccessKey: document.getElementById('secretAccessKey').value,
      region: document.getElementById('region').value
    };
    
    accounts.push(account);
    saveAccounts();
    updateAccountSelector();
    updateAccountList();
    
    // フォームをクリア
    form.reset();
    
    // 追加したアカウントを自動選択
    currentAccountId = account.id;
    document.getElementById('accountSelector').value = currentAccountId;
    
    alert(`アカウント「${account.name}」を追加しました！`);
  });
});

// アカウントを削除
function deleteAccount(accountId) {
  const account = accounts.find(a => a.id === accountId);
  if (!account) return;
  
  if (confirm(`アカウント「${account.name}」を削除しますか？`)) {
    accounts = accounts.filter(a => a.id !== accountId);
    saveAccounts();
    updateAccountSelector();
    updateAccountList();
    
    // 削除したアカウントが選択中だった場合はクリア
    if (currentAccountId === accountId) {
      currentAccountId = null;
      document.getElementById('accountSelector').value = '';
      clearData();
      if (accounts.length === 0) {
        showNoAccountMessage();
      }
    }
  }
}

// アカウント未選択メッセージを表示
function showNoAccountMessage() {
  const tableBody = document.getElementById('costTableBody');
  tableBody.innerHTML = `
    <tr>
      <td colspan="20">
        <div class="no-account-message">
          ⚠️ アカウントが登録されていません。<br>
          右上の「⚙️ アカウント管理」ボタンからAWSアカウントを追加してください。
        </div>
      </td>
    </tr>
  `;
  
  // サマリーカードもクリア
  document.getElementById('totalCost').textContent = '$0.00';
  document.getElementById('todayCost').textContent = '$0.00';
}

// メッセージを非表示
function hideNoAccountMessage() {
  // refreshData()が呼ばれるので特に何もしない
}

// データをクリア
function clearData() {
  const tableBody = document.getElementById('costTableBody');
  tableBody.innerHTML = `
    <tr>
      <td colspan="20" style="text-align: center; padding: 40px; color: #999;">
        アカウントを選択してください
      </td>
    </tr>
  `;
  
  document.getElementById('totalCost').textContent = '$0.00';
  document.getElementById('todayCost').textContent = '$0.00';
}

// モックデータ（アカウントごとに異なるデータを生成）
function generateMockData(accountId) {
  const account = accounts.find(a => a.id === accountId);
  if (!account) return null;
  
  // アカウントIDをシードに使って異なるデータを生成
  const seed = parseInt(accountId) % 1000;
  const multiplier = 1 + (seed / 1000);
  
  // 今日の日付を取得
  const today = new Date();
  
  // 日毎のデータを生成（1日から31日まで）
  const dailyCosts = [];
  for (let day = 1; day <= 31; day++) {
    const date = new Date(today.getFullYear(), today.getMonth(), day);
    const dateStr = date.toLocaleDateString('ja-JP', { month: '2-digit', day: '2-digit' });
    
    // 日によって変動を持たせる
    const dayMultiplier = multiplier * (0.8 + (day % 10) * 0.04);
    
    dailyCosts.push({
      date: dateStr,
      ec2: (15.5 * dayMultiplier).toFixed(2),
      s3: (8.2 * dayMultiplier).toFixed(2),
      rds: (12.3 * dayMultiplier).toFixed(2),
      lambda: (3.5 * dayMultiplier).toFixed(2),
      cloudfront: (6.8 * dayMultiplier).toFixed(2),
      dynamodb: (5.2 * dayMultiplier).toFixed(2),
      vpc: (2.1 * dayMultiplier).toFixed(2),
      ecs: (9.4 * dayMultiplier).toFixed(2),
      eks: (11.6 * dayMultiplier).toFixed(2),
      elasticache: (7.3 * dayMultiplier).toFixed(2),
      cloudwatch: (3.8 * dayMultiplier).toFixed(2),
      sns: (0.9 * dayMultiplier).toFixed(2),
      sqs: (1.2 * dayMultiplier).toFixed(2),
      route53: (2.5 * dayMultiplier).toFixed(2),
      glue: (4.7 * dayMultiplier).toFixed(2),
      athena: (2.3 * dayMultiplier).toFixed(2),
      kinesis: (5.9 * dayMultiplier).toFixed(2),
      ebs: (8.6 * dayMultiplier).toFixed(2),
      apigateway: (3.2 * dayMultiplier).toFixed(2),
      datatransfer: (4.1 * dayMultiplier).toFixed(2)
    });
  }
  
  // 今月の合計を計算
  const totalCost = dailyCosts.reduce((sum, day) => {
    return sum + 
      parseFloat(day.ec2) + parseFloat(day.s3) + parseFloat(day.rds) + parseFloat(day.lambda) +
      parseFloat(day.cloudfront) + parseFloat(day.dynamodb) + parseFloat(day.vpc) + parseFloat(day.ecs) +
      parseFloat(day.eks) + parseFloat(day.elasticache) + parseFloat(day.cloudwatch) + parseFloat(day.sns) +
      parseFloat(day.sqs) + parseFloat(day.route53) + parseFloat(day.glue) + parseFloat(day.athena) +
      parseFloat(day.kinesis) + parseFloat(day.ebs) + parseFloat(day.apigateway) + parseFloat(day.datatransfer);
  }, 0).toFixed(2);
  
  // 今日のコスト
  const todayCost = dailyCosts.length > 0 ? 
    (parseFloat(dailyCosts[dailyCosts.length - 1].ec2) + 
     parseFloat(dailyCosts[dailyCosts.length - 1].s3) + 
     parseFloat(dailyCosts[dailyCosts.length - 1].rds) + 
     parseFloat(dailyCosts[dailyCosts.length - 1].lambda) +
     parseFloat(dailyCosts[dailyCosts.length - 1].cloudfront) +
     parseFloat(dailyCosts[dailyCosts.length - 1].dynamodb) +
     parseFloat(dailyCosts[dailyCosts.length - 1].vpc) +
     parseFloat(dailyCosts[dailyCosts.length - 1].ecs) +
     parseFloat(dailyCosts[dailyCosts.length - 1].eks) +
     parseFloat(dailyCosts[dailyCosts.length - 1].elasticache) +
     parseFloat(dailyCosts[dailyCosts.length - 1].cloudwatch) +
     parseFloat(dailyCosts[dailyCosts.length - 1].sns) +
     parseFloat(dailyCosts[dailyCosts.length - 1].sqs) +
     parseFloat(dailyCosts[dailyCosts.length - 1].route53) +
     parseFloat(dailyCosts[dailyCosts.length - 1].glue) +
     parseFloat(dailyCosts[dailyCosts.length - 1].athena) +
     parseFloat(dailyCosts[dailyCosts.length - 1].kinesis) +
     parseFloat(dailyCosts[dailyCosts.length - 1].ebs) +
     parseFloat(dailyCosts[dailyCosts.length - 1].apigateway) +
     parseFloat(dailyCosts[dailyCosts.length - 1].datatransfer)).toFixed(2) : '0.00';
  
  return {
    accountName: account.name,
    accountId: account.accountId,
    totalCost: totalCost,
    todayCost: todayCost,
    dailyCosts: dailyCosts
  };
}

// 数値をフォーマット
function formatCurrency(value) {
  return new Intl.NumberFormat('ja-JP', {
    style: 'currency',
    currency: 'USD'
  }).format(value);
}

// サマリーカードを更新
function updateSummaryCards(data) {
  document.getElementById('totalCost').textContent = formatCurrency(data.totalCost);
  document.getElementById('todayCost').textContent = formatCurrency(data.todayCost);
  
  // サブタイトルにアカウント名を表示
  document.querySelector('.subtitle').textContent = 
    `リアルタイムでAWSのコストを確認 | ${data.accountName} (${data.accountId})`;
}

// ソート状態を保持
let currentSortOrder = 'asc'; // 'asc' または 'desc'
let currentDailyCosts = [];
let currentSortColumn = null; // 現在ソート中の列（日付またはnull）
let currentServiceOrder = []; // サービスの表示順序

// サービスのデフォルト順序を定義
const defaultServiceOrder = [
  'ec2', 's3', 'rds', 'lambda', 'cloudfront', 'dynamodb', 'vpc', 'ecs',
  'eks', 'elasticache', 'cloudwatch', 'sns', 'sqs', 'route53', 'glue',
  'athena', 'kinesis', 'ebs', 'apigateway', 'datatransfer'
];

// 日付でソート（時系列順）
function sortByDate() {
  currentSortOrder = currentSortOrder === 'asc' ? 'desc' : 'asc';
  currentSortColumn = null;
  
  if (currentSortOrder === 'asc') {
    currentDailyCosts.sort((a, b) => {
      const dateA = new Date('2024/' + a.date);
      const dateB = new Date('2024/' + b.date);
      return dateA - dateB;
    });
  } else {
    currentDailyCosts.sort((a, b) => {
      const dateA = new Date('2024/' + a.date);
      const dateB = new Date('2024/' + b.date);
      return dateB - dateA;
    });
  }
  
  // サービス順序をデフォルトに戻す
  currentServiceOrder = [...defaultServiceOrder];
  updateCostTable(currentDailyCosts);
}

// 特定の日付のコストでサービスをソート
function sortByDateCost(dateStr) {
  // 同じ列をクリックした場合は昇順・降順を切り替え
  if (currentSortColumn === dateStr) {
    currentSortOrder = currentSortOrder === 'asc' ? 'desc' : 'asc';
  } else {
    currentSortColumn = dateStr;
    currentSortOrder = 'desc'; // 新しい列は降順から開始
  }
  
  // その日のデータを取得
  const dayData = currentDailyCosts.find(day => day.date === dateStr);
  if (!dayData) return;
  
  // サービスをその日のコストでソート
  const serviceKeys = [...defaultServiceOrder];
  serviceKeys.sort((a, b) => {
    const costA = parseFloat(dayData[a]);
    const costB = parseFloat(dayData[b]);
    return currentSortOrder === 'asc' ? costA - costB : costB - costA;
  });
  
  currentServiceOrder = serviceKeys;
  updateCostTable(currentDailyCosts);
}

// サービス名でソート
function sortByServiceName() {
  // 同じ列をクリックした場合は昇順・降順を切り替え
  if (currentSortColumn === 'service') {
    currentSortOrder = currentSortOrder === 'asc' ? 'desc' : 'asc';
  } else {
    currentSortColumn = 'service';
    currentSortOrder = 'asc'; // サービス名は昇順から開始
  }
  
  const serviceMap = {
    'ec2': 'Amazon EC2',
    's3': 'Amazon S3',
    'rds': 'Amazon RDS',
    'lambda': 'AWS Lambda',
    'cloudfront': 'Amazon CloudFront',
    'dynamodb': 'Amazon DynamoDB',
    'vpc': 'Amazon VPC',
    'ecs': 'Amazon ECS',
    'eks': 'Amazon EKS',
    'elasticache': 'Amazon ElastiCache',
    'cloudwatch': 'Amazon CloudWatch',
    'sns': 'Amazon SNS',
    'sqs': 'Amazon SQS',
    'route53': 'Amazon Route53',
    'glue': 'AWS Glue',
    'athena': 'Amazon Athena',
    'kinesis': 'Amazon Kinesis',
    'ebs': 'Amazon EBS',
    'apigateway': 'Amazon API Gateway',
    'datatransfer': 'AWS Data Transfer'
  };
  
  // サービスをサービス名でソート
  const serviceKeys = [...defaultServiceOrder];
  serviceKeys.sort((a, b) => {
    const nameA = serviceMap[a];
    const nameB = serviceMap[b];
    return currentSortOrder === 'asc' ? nameA.localeCompare(nameB) : nameB.localeCompare(nameA);
  });
  
  currentServiceOrder = serviceKeys;
  updateCostTable(currentDailyCosts);
}

// 合計（月間合計）でソート
function sortByTotal() {
  // 同じ列をクリックした場合は昇順・降順を切り替え
  if (currentSortColumn === 'total') {
    currentSortOrder = currentSortOrder === 'asc' ? 'desc' : 'asc';
  } else {
    currentSortColumn = 'total';
    currentSortOrder = 'desc'; // 合計は降順から開始
  }
  
  // 各サービスの合計金額を計算
  const serviceKeys = [...defaultServiceOrder];
  const serviceTotals = {};
  
  serviceKeys.forEach(serviceKey => {
    let total = 0;
    currentDailyCosts.forEach(day => {
      total += parseFloat(day[serviceKey]);
    });
    serviceTotals[serviceKey] = total;
  });
  
  // サービスを合計金額でソート
  serviceKeys.sort((a, b) => {
    const totalA = serviceTotals[a];
    const totalB = serviceTotals[b];
    return currentSortOrder === 'asc' ? totalA - totalB : totalB - totalA;
  });
  
  currentServiceOrder = serviceKeys;
  updateCostTable(currentDailyCosts);
}

// テーブルを更新（日毎表示）
function updateCostTable(dailyCosts) {
  currentDailyCosts = [...dailyCosts];
  
  const thead = document.querySelector('#costTable thead tr');
  const tbody = document.getElementById('costTableBody');
  
  // ソートアイコン
  const serviceSortIcon = currentSortColumn === 'service' ? (currentSortOrder === 'asc' ? ' ▲' : ' ▼') : '';
  const dateSortIcon = currentSortColumn === null ? (currentSortOrder === 'asc' ? ' ▲' : ' ▼') : '';
  
  // ヘッダーを生成（サービス名 + 各日付 + 合計）
  thead.innerHTML = `<th style="cursor: pointer;" onclick="sortByServiceName()" title="サービス名でソート">サービス名${serviceSortIcon}</th>`;
  
  currentDailyCosts.forEach(day => {
    const isCurrentSort = currentSortColumn === day.date;
    const sortIcon = isCurrentSort ? (currentSortOrder === 'asc' ? ' ▲' : ' ▼') : '';
    thead.innerHTML += `<th style="cursor: pointer;" onclick="sortByDateCost('${day.date}')" title="この日のコストでソート">${day.date}${sortIcon}</th>`;
  });
  
  const totalSortIcon = currentSortColumn === 'total' ? (currentSortOrder === 'asc' ? ' ▲' : ' ▼') : '';
  thead.innerHTML += `<th style="cursor: pointer;" onclick="sortByTotal()" title="合計でソート">合計${totalSortIcon}</th>`;
  
  // サービス別のデータを集計
  const serviceMap = {
    'ec2': 'Amazon EC2',
    's3': 'Amazon S3',
    'rds': 'Amazon RDS',
    'lambda': 'AWS Lambda',
    'cloudfront': 'Amazon CloudFront',
    'dynamodb': 'Amazon DynamoDB',
    'vpc': 'Amazon VPC',
    'ecs': 'Amazon ECS',
    'eks': 'Amazon EKS',
    'elasticache': 'Amazon ElastiCache',
    'cloudwatch': 'Amazon CloudWatch',
    'sns': 'Amazon SNS',
    'sqs': 'Amazon SQS',
    'route53': 'Amazon Route53',
    'glue': 'AWS Glue',
    'athena': 'Amazon Athena',
    'kinesis': 'Amazon Kinesis',
    'ebs': 'Amazon EBS',
    'apigateway': 'Amazon API Gateway',
    'datatransfer': 'AWS Data Transfer'
  };
  
  // サービス順序が設定されていない場合はデフォルトを使用
  if (currentServiceOrder.length === 0) {
    currentServiceOrder = [...defaultServiceOrder];
  }
  
  tbody.innerHTML = '';
  
  currentServiceOrder.forEach(serviceKey => {
    const serviceName = serviceMap[serviceKey];
    const row = document.createElement('tr');
    let rowHTML = `<td class="service-name">${serviceName}</td>`;
    let serviceTotal = 0;
    
    // 各日付のコストを追加
    currentDailyCosts.forEach(day => {
      const cost = parseFloat(day[serviceKey]);
      serviceTotal += cost;
      rowHTML += `<td class="cost-value">${formatCurrency(cost.toFixed(2))}</td>`;
    });
    
    // サービスの合計を追加
    rowHTML += `<td class="cost-value" style="font-weight: bold;">${formatCurrency(serviceTotal.toFixed(2))}</td>`;
    
    row.innerHTML = rowHTML;
    tbody.appendChild(row);
  });
  
  // 合計行を追加
  const totalRow = document.createElement('tr');
  totalRow.style.fontWeight = 'bold';
  let totalRowHTML = '<td class="service-name" style="background: #f8f9fa;">合計</td>';
  let grandTotal = 0;
  
  currentDailyCosts.forEach(day => {
    const dayTotal = parseFloat(day.ec2) + parseFloat(day.s3) + parseFloat(day.rds) + 
                     parseFloat(day.lambda) + parseFloat(day.cloudfront) + parseFloat(day.dynamodb) +
                     parseFloat(day.vpc) + parseFloat(day.ecs) + parseFloat(day.eks) +
                     parseFloat(day.elasticache) + parseFloat(day.cloudwatch) + parseFloat(day.sns) +
                     parseFloat(day.sqs) + parseFloat(day.route53) + parseFloat(day.glue) +
                     parseFloat(day.athena) + parseFloat(day.kinesis) + parseFloat(day.ebs) +
                     parseFloat(day.apigateway) + parseFloat(day.datatransfer);
    grandTotal += dayTotal;
    totalRowHTML += `<td class="cost-value" style="background: #f8f9fa;">${formatCurrency(dayTotal.toFixed(2))}</td>`;
  });
  
  totalRowHTML += `<td class="cost-value" style="background: #e9ecef; font-weight: bold;">${formatCurrency(grandTotal.toFixed(2))}</td>`;
  totalRow.innerHTML = totalRowHTML;
  tbody.appendChild(totalRow);
}

// 最終更新時刻を更新
function updateLastUpdated() {
  const now = new Date();
  const formatted = new Intl.DateTimeFormat('ja-JP', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  }).format(now);
  
  document.getElementById('lastUpdated').textContent = `最終更新: ${formatted}`;
}

// データを更新
function refreshData() {
  console.log('データを更新中...');
  
  // アカウントが選択されていない場合
  if (!currentAccountId) {
    alert('アカウントを選択してください');
    return;
  }
  
  // ローディング表示
  showLoading();
  
  // ボタンを無効化
  const btn = document.querySelector('.refresh-btn');
  btn.disabled = true;
  btn.textContent = '🔄 更新中...';
  
  // 実際のアプリではここでAWS APIを呼び出す
  // 今はモックデータを使用
  setTimeout(() => {
    const mockData = generateMockData(currentAccountId);
    if (mockData) {
      updateSummaryCards(mockData);
      updateCostTable(mockData.dailyCosts);
      updateLastUpdated();
      console.log('データ更新完了:', mockData.accountName);
    }
    
    btn.disabled = false;
    btn.textContent = '🔄 データを更新';
    hideLoading();
  }, 1000);
}

// 設定モーダルを開く
function openSettings() {
  const modal = document.getElementById('settingsModal');
  modal.style.display = 'block';
  updateApiKeyDisplay();
}

// 設定モーダルを閉じる
function closeSettings() {
  const modal = document.getElementById('settingsModal');
  modal.style.display = 'none';
  isApiKeyVisible = false;
  updateApiKeyDisplay();
}

// APIキー表示を更新
function updateApiKeyDisplay() {
  const statusDiv = document.getElementById('apiKeyStatus');
  const displayDiv = document.getElementById('apiKeyDisplay');
  const formDiv = document.getElementById('apiKeyForm');
  const keyText = document.getElementById('apiKeyText');
  
  if (openaiApiKey) {
    // 登録済み
    statusDiv.innerHTML = '<span class="status-badge status-registered">✓ 登録済み</span>';
    displayDiv.style.display = 'block';
    formDiv.style.display = 'none';
    
    if (isApiKeyVisible) {
      keyText.textContent = openaiApiKey;
    } else {
      const visiblePart = openaiApiKey.substring(0, 7);
      keyText.textContent = visiblePart + '••••••••••••••••••••••••••••••••';
    }
  } else {
    // 未登録
    statusDiv.innerHTML = '<span class="status-badge status-not-registered">未登録</span>';
    displayDiv.style.display = 'none';
    formDiv.style.display = 'block';
  }
}

// APIキーの表示/非表示を切り替え
function toggleApiKeyVisibility() {
  isApiKeyVisible = !isApiKeyVisible;
  updateApiKeyDisplay();
}

// APIキーを削除
function deleteApiKey() {
  if (confirm('OpenAI APIキーを削除しますか？')) {
    openaiApiKey = null;
    localStorage.removeItem('openaiApiKey');
    isApiKeyVisible = false;
    updateApiKeyDisplay();
    alert('APIキーを削除しました');
  }
}

// APIキー追加フォームの処理
document.addEventListener('DOMContentLoaded', () => {
  const apiKeyForm = document.getElementById('addApiKeyForm');
  if (apiKeyForm) {
    apiKeyForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const apiKey = document.getElementById('openaiApiKey').value.trim();
      
      // 簡易バリデーション
      if (!apiKey.startsWith('sk-')) {
        alert('無効なAPIキーです。OpenAI APIキーは "sk-" で始まる必要があります。');
        return;
      }
      
      saveApiKey(apiKey);
      document.getElementById('openaiApiKey').value = '';
      alert('APIキーを保存しました！');
    });
  }
});

// モーダル外クリックで閉じる
window.onclick = function(event) {
  const accountModal = document.getElementById('accountModal');
  const settingsModal = document.getElementById('settingsModal');
  
  if (event.target === accountModal) {
    closeAccountManager();
  }
  if (event.target === settingsModal) {
    closeSettings();
  }
}

// 初期化
window.addEventListener('DOMContentLoaded', () => {
  console.log('AWS Cost Checker started');
  loadAccounts();
  loadApiKey();
  
  // アカウントがある場合は最初のアカウントを自動選択
  if (accounts.length > 0 && !currentAccountId) {
    currentAccountId = accounts[0].id;
    document.getElementById('accountSelector').value = currentAccountId;
    
    // 初回読み込み時もローディング表示
    showLoading();
    setTimeout(() => {
      refreshData();
    }, 500);
  }
  
  // APIキーの状態をコンソールに表示
  if (openaiApiKey) {
    console.log('OpenAI API Key: Registered ✓');
  } else {
    console.log('OpenAI API Key: Not registered');
  }
});
