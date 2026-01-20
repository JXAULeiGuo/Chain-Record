import React, { useEffect, useState, useMemo } from 'react';
import dayjs from 'dayjs';
import isSameOrBefore from 'dayjs/plugin/isSameOrBefore';
import LoadingSpinner from '../components/LoadingSpinner';
import PlatformIcon from '../components/PlatformIcon';
import { getPlatform } from '../data/platforms';
import { useAuth } from '../contexts/AuthContext';
import userStorage from '../utils/userStorage';
import '../styles/Dashboard.css';

// 扩展 dayjs 插件（只执行一次）
dayjs.extend(isSameOrBefore);

interface Claim {
  id: string;
  url: string;
  title?: string;
  platformId?: string;
  urlHash: string;
  contentHash: string;
  createdAt: string;
  verified: boolean;
  onChain?: boolean;
}

interface PlatformStats {
  platformId: string;
  count: number;
  color: string;
  name: string;
  percentage: number;
}

interface DayData {
  date: dayjs.Dayjs | null;
  count: number;
  level: number;
}

const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const [claims, setClaims] = useState<Claim[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedYear, setSelectedYear] = useState(dayjs().year());

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        // 使用用户特定的存储
        if (user?.id) {
          const storedClaims = userStorage.getClaims(user.id);
          setClaims(storedClaims);
        }
      } catch (err) {
        console.error('Error loading data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user?.id]);

  // 按平台统计链接数量（用于饼图）
  const platformStats = useMemo((): PlatformStats[] => {
    const stats: Record<string, number> = {};
    claims.forEach(claim => {
      const pid = claim.platformId || 'website';
      stats[pid] = (stats[pid] || 0) + 1;
    });
    
    const total = claims.length || 1;
    return Object.entries(stats)
      .map(([platformId, count]) => {
        const platform = getPlatform(platformId);
        return {
          platformId,
          count,
          color: platform?.color || '#666',
          name: platform?.nameCn || platformId,
          percentage: (count / total) * 100
        };
      })
      .sort((a, b) => b.count - a.count);
  }, [claims]);

  // 计算饼图的 conic-gradient
  const pieGradient = useMemo(() => {
    if (platformStats.length === 0) return 'conic-gradient(#e0e0e0 0deg 360deg)';
    
    let currentAngle = 0;
    const segments = platformStats.map(stat => {
      const startAngle = currentAngle;
      const angle = (stat.percentage / 100) * 360;
      currentAngle += angle;
      return `${stat.color} ${startAngle}deg ${currentAngle}deg`;
    });
    
    return `conic-gradient(${segments.join(', ')})`;
  }, [platformStats]);

  // 生成年度热力图数据（按周组织，类似GitHub风格）- 优化版本
  const heatmapData = useMemo(() => {
    const year = selectedYear;
    const startOfYear = dayjs(`${year}-01-01`);
    const endOfYear = dayjs(`${year}-12-31`);
    
    // 预先统计每天的上链数量（使用Map提高查找效率）
    const countByDate = new Map<string, number>();
    claims.forEach(claim => {
      if (claim.onChain && claim.createdAt) {
        const claimDate = dayjs(claim.createdAt);
        if (claimDate.year() === year) {
          const dateKey = claimDate.format('YYYY-MM-DD');
          countByDate.set(dateKey, (countByDate.get(dateKey) || 0) + 1);
        }
      }
    });
    
    const weeks: DayData[][] = [];
    let currentWeek: DayData[] = [];
    
    // 填充第一周开始前的空白
    const firstDayOfWeek = startOfYear.day();
    for (let i = 0; i < firstDayOfWeek; i++) {
      currentWeek.push({ date: null, count: -1, level: -1 });
    }
    
    // 生成全年日期并直接赋值count
    let current = startOfYear;
    let maxCount = 0;
    while (current.isSameOrBefore(endOfYear)) {
      const dateKey = current.format('YYYY-MM-DD');
      const count = countByDate.get(dateKey) || 0;
      maxCount = Math.max(maxCount, count);
      currentWeek.push({ date: current, count, level: 0 });
      
      if (current.day() === 6) { // 周六，一周结束
        weeks.push(currentWeek);
        currentWeek = [];
      }
      current = current.add(1, 'day');
    }
    
    // 处理最后一周
    if (currentWeek.length > 0) {
      while (currentWeek.length < 7) {
        currentWeek.push({ date: null, count: -1, level: -1 });
      }
      weeks.push(currentWeek);
    }
    
    // 计算热力等级（一次性计算）
    const threshold1 = maxCount * 0.25;
    const threshold2 = maxCount * 0.5;
    const threshold3 = maxCount * 0.75;
    weeks.forEach(week => {
      week.forEach(day => {
        if (day.count < 0) return;
        if (day.count === 0) day.level = 0;
        else if (day.count <= threshold1) day.level = 1;
        else if (day.count <= threshold2) day.level = 2;
        else if (day.count <= threshold3) day.level = 3;
        else day.level = 4;
      });
    });
    
    return weeks;
  }, [claims, selectedYear]);

  // 获取月份标签位置
  const monthLabels = useMemo(() => {
    const labels: { month: string; weekIndex: number }[] = [];
    let lastMonth = -1;
    
    heatmapData.forEach((week, weekIndex) => {
      const validDay = week.find(d => d.date !== null);
      if (validDay && validDay.date) {
        const month = validDay.date.month();
        if (month !== lastMonth) {
          labels.push({
            month: `${validDay.date.month() + 1}月`,
            weekIndex
          });
          lastMonth = month;
        }
      }
    });
    
    return labels;
  }, [heatmapData]);

  // 统计数据
  const stats = useMemo(() => {
    const yearClaims = claims.filter(c => 
      c.onChain && dayjs(c.createdAt).year() === selectedYear
    );
    const totalOnChain = yearClaims.length;
    const activeDays = new Set(
      yearClaims.map(c => dayjs(c.createdAt).format('YYYY-MM-DD'))
    ).size;
    
    return { totalOnChain, activeDays };
  }, [claims, selectedYear]);

  // 可选年份
  const availableYears = useMemo(() => {
    const currentYear = dayjs().year();
    return [currentYear - 2, currentYear - 1, currentYear, currentYear + 1];
  }, []);

  const weekDays = ['日', '一', '二', '三', '四', '五', '六'];

  if (loading) return <LoadingSpinner />;

  return (
    <div className="dashboard">
      <h2>控制面板</h2>

      <div className="dashboard-grid">
        {/* 链接统计 - 饼状图 */}
        <div className="dashboard-card">
          <h3>链接统计</h3>
          {platformStats.length === 0 ? (
            <p className="no-data">暂无数据</p>
          ) : (
            <div className="pie-chart-container">
              <div className="pie-chart-wrapper">
                <div 
                  className="pie-chart"
                  style={{ background: pieGradient }}
                >
                  <div className="pie-center">
                    <span className="pie-total">{claims.length}</span>
                    <span className="pie-label">总链接</span>
                  </div>
                </div>
              </div>
              <div className="pie-legend">
                {platformStats.map(stat => (
                  <div key={stat.platformId} className="legend-item">
                    <span 
                      className="legend-color" 
                      style={{ backgroundColor: stat.color }}
                    />
                    <PlatformIcon platformId={stat.platformId} size={16} />
                    <span className="legend-name">{stat.name}</span>
                    <span className="legend-count">{stat.count}</span>
                    <span className="legend-percent">({stat.percentage.toFixed(0)}%)</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* 活跃热力图 */}
        <div className="dashboard-card heatmap-card">
          <div className="heatmap-header">
            <h3>上链活跃度</h3>
            <div className="year-selector">
              {availableYears.map(year => (
                <button
                  key={year}
                  className={`year-btn ${selectedYear === year ? 'active' : ''}`}
                  onClick={() => setSelectedYear(year)}
                >
                  {year}年
                </button>
              ))}
            </div>
          </div>
          
          {/* 统计摘要 */}
          <div className="heatmap-stats">
            <div className="stat-item">
              <span className="stat-label">年度上链</span>
              <span className="stat-value">{stats.totalOnChain}次</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">活跃天数</span>
              <span className="stat-value">{stats.activeDays}天</span>
            </div>
          </div>

          <div className="heatmap-wrapper">
            {/* 月份标签 */}
            <div className="month-labels">
              <div className="weekday-spacer"></div>
              {monthLabels.map((label, idx) => (
                <span 
                  key={idx} 
                  className="month-label"
                  style={{ gridColumn: label.weekIndex + 2 }}
                >
                  {label.month}
                </span>
              ))}
            </div>
            
            <div className="heatmap-body">
              {/* 星期标签 */}
              <div className="weekday-labels">
                {weekDays.map((day, idx) => (
                  <span key={idx} className="weekday-label">{day}</span>
                ))}
              </div>
              
              {/* 热力图网格 */}
              <div className="heatmap-grid">
                {heatmapData.map((week, weekIndex) => (
                  <div key={weekIndex} className="heatmap-week">
                    {week.map((day, dayIndex) => (
                      <div
                        key={dayIndex}
                        className={`heatmap-day ${day.level >= 0 ? `level-${day.level}` : 'empty'}`}
                        title={day.date ? `${day.date.format('YYYY/MM/DD')}: ${day.count} 次上链` : ''}
                      />
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>
          
          {/* 图例 */}
          <div className="heatmap-legend">
            <span>上链程度：</span>
            <div className="heatmap-day level-0" />
            <div className="heatmap-day level-1" />
            <div className="heatmap-day level-2" />
            <div className="heatmap-day level-3" />
            <div className="heatmap-day level-4" />
          </div>
        </div>
      </div>

      <section className="recent-claims">
        <h3>最近链接</h3>
        {claims.length === 0 ? (
          <p>暂无链接。<a href="/claim/create">添加您的第一个链接</a></p>
        ) : (
          <div className="claims-list">
            {claims.slice(0, 5).map(claim => {
              const platform = claim.platformId ? getPlatform(claim.platformId) : null;
              return (
                <div key={claim.id} className="claim-item">
                  <div className="claim-icon">
                    <PlatformIcon platformId={claim.platformId || 'website'} size={24} />
                  </div>
                  <div className="claim-content">
                    <div className="claim-title">{claim.title || claim.url}</div>
                    <div className="claim-meta">
                      {platform && <span className="claim-platform">{platform.nameCn}</span>}
                      <span className="claim-date">
                        {claim.createdAt && dayjs(claim.createdAt).format('YYYY/MM/DD')}
                      </span>
                      {claim.onChain && <span className="claim-verified">已上链</span>}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};

export default Dashboard;
