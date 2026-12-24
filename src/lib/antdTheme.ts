import { theme, type ThemeConfig } from 'antd';

export const carsbergAntdTheme: ThemeConfig = {
  algorithm: theme.darkAlgorithm,
  token: {
    colorPrimary: '#1B897E',
    colorInfo: '#1B897E',
    colorSuccess: '#1D6E45',
    colorWarning: '#E68D33',
    colorError: '#DC2626',
    colorBgBase: '#0B0D10',
    colorBgContainer: '#121716',
    colorBgElevated: '#18201E',
    colorTextBase: '#F2F4F7',
    colorTextSecondary: '#9BA3B0',
    colorBorder: 'rgba(201, 229, 217, 0.12)',
    colorBorderSecondary: 'rgba(201, 229, 217, 0.08)',
    borderRadius: 8,
    borderRadiusLG: 12,
    fontFamily: "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif",
    controlHeight: 42,
    motionDurationMid: '0.2s',
    motionDurationSlow: '0.3s',
  },
  components: {
    Button: {
      fontWeight: 600,
      controlHeight: 42,
      borderRadius: 8,
    },
    Modal: {
      contentBg: '#121716',
      headerBg: '#121716',
      titleColor: '#F2F4F7',
      borderRadiusLG: 12,
    },
    Drawer: {
      colorBgElevated: '#0D1210',
    },
    Steps: {
      colorPrimary: '#1B897E',
    },
    Segmented: {
      trackBg: '#101513',
      itemSelectedBg: '#1B897E',
      itemSelectedColor: '#FFFFFF',
      itemColor: '#9BA3B0',
      itemHoverColor: '#F2F4F7',
    },
    Rate: {
      starColor: '#EDB635',
    },
    Skeleton: {
      gradientFromColor: 'rgba(201,229,217,0.05)',
      gradientToColor: 'rgba(201,229,217,0.12)',
    },
  },
};
