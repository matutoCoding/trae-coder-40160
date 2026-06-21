export default defineAppConfig({
  pages: [
    'pages/queue/index',
    'pages/schedule/index',
    'pages/standby/index',
    'pages/mine/index',
    'pages/artisan-detail/index',
    'pages/ticket-result/index'
  ],
  window: {
    backgroundTextStyle: 'light',
    navigationBarBackgroundColor: '#C8102E',
    navigationBarTitleText: '印章篆刻定制',
    navigationBarTextStyle: 'white',
    backgroundColor: '#FAF7F2'
  },
  tabBar: {
    color: '#8B7355',
    selectedColor: '#C8102E',
    backgroundColor: '#FFFFFF',
    borderStyle: 'white',
    list: [
      {
        pagePath: 'pages/queue/index',
        text: '排队叫号'
      },
      {
        pagePath: 'pages/schedule/index',
        text: '篆刻排期'
      },
      {
        pagePath: 'pages/standby/index',
        text: '候补补位'
      },
      {
        pagePath: 'pages/mine/index',
        text: '我的'
      }
    ]
  }
})
