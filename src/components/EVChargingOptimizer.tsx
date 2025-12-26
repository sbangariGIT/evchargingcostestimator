import React, { useState, useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Battery, Zap, TrendingUp, Calculator, Info, ChevronDown, ChevronUp, Bug, X } from 'lucide-react';

interface InfoTooltipProps {
  content: string;
}

const InfoTooltip: React.FC<InfoTooltipProps> = ({ content }) => {
  const [show, setShow] = useState(false);
  
  return (
    <div className="relative inline-block ml-2">
      <button
        onMouseEnter={() => setShow(true)}
        onMouseLeave={() => setShow(false)}
        onClick={() => setShow(!show)}
        className="text-blue-500 hover:text-blue-700 focus:outline-none"
      >
        <Info className="w-4 h-4" />
      </button>
      {show && (
        <div className="absolute z-10 w-72 p-3 bg-gray-900 text-white text-sm rounded-lg shadow-lg -top-2 left-6">
          {content}
          <div className="absolute w-2 h-2 bg-gray-900 transform rotate-45 -left-1 top-3"></div>
        </div>
      )}
    </div>
  );
};

const EVChargingOptimizer: React.FC = () => {
  // Basic parameters
  const [dcCostPerKm, setDcCostPerKm] = useState(0.6);
  const [acCostPerKm, setAcCostPerKm] = useState(3.7);
  const [batteryCapacity, setBatteryCapacity] = useState(50);
  const [replacementCost, setReplacementCost] = useState(800000);
  const [annualKm, setAnnualKm] = useState(15000);
  const [planningHorizon, setPlanningHorizon] = useState(8);
  const [vehicleAge, setVehicleAge] = useState(0);
  
  // Advanced parameters
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [dcDegradationFactor, setDcDegradationFactor] = useState(2.5);
  const [baseDegradationRate, setBaseDegradationRate] = useState(2.5);
  
  // Custom DC ratio for comparison
  const [customDcRatio, setCustomDcRatio] = useState(50);
  
  // Bug report modal state
  const [showBugReport, setShowBugReport] = useState(false);
  const [bugReport, setBugReport] = useState({
    description: '',
    steps: '',
    expected: '',
    actual: ''
  });
  
  const optimization = useMemo(() => {
    const results: Array<{
      dcRatio: number;
      acRatio: number;
      annualChargingCost: number;
      annualizedBatteryCost: number;
      timeSavedHours: number;
      totalAnnualCost: number;
      totalCost: number;
      degradationRate: string;
      yearsToReplacement: string;
    }> = [];
    
    for (let dcRatio = 0; dcRatio <= 100; dcRatio += 5) {
      const acRatio = 100 - dcRatio;
      const dcFraction = dcRatio / 100;
      const acFraction = acRatio / 100;
      
      const annualChargingCost = (dcFraction * dcCostPerKm + acFraction * acCostPerKm) * annualKm;
      
      const additionalDcDegradation = dcFraction * (dcDegradationFactor - 1) * baseDegradationRate;
      const totalDegradationRate = baseDegradationRate + additionalDcDegradation;
      
      const calendarAgingMultiplier = 1 + (vehicleAge * 0.05);
      const effectiveDegradationRate = totalDegradationRate * calendarAgingMultiplier;
      
      const yearsToReplacement = 30 / effectiveDegradationRate;
      const replacementsNeeded = planningHorizon / yearsToReplacement;
      const annualizedBatteryCost = (replacementCost * replacementsNeeded) / planningHorizon;
      
      // Calculate time saved with DC charging
      const chargingSessions = annualKm / 300;
      const dcTimeSavedHours = dcFraction * chargingSessions * 4; // 4 hours saved per DC session
      
      const totalAnnualCost = annualChargingCost + annualizedBatteryCost;
      const totalCost = totalAnnualCost * planningHorizon;
      
      results.push({
        dcRatio,
        acRatio,
        annualChargingCost: Math.round(annualChargingCost),
        annualizedBatteryCost: Math.round(annualizedBatteryCost),
        timeSavedHours: Math.round(dcTimeSavedHours),
        totalAnnualCost: Math.round(totalAnnualCost),
        totalCost: Math.round(totalCost),
        degradationRate: effectiveDegradationRate.toFixed(2),
        yearsToReplacement: yearsToReplacement.toFixed(1)
      });
    }
    
    const optimal = results.reduce((min, curr) => 
      curr.totalAnnualCost < min.totalAnnualCost ? curr : min
    );
    
    // Calculate AC-only baseline
    const calendarAgingMultiplier = 1 + (vehicleAge * 0.05);
    const acOnlyDegradationRate = baseDegradationRate * calendarAgingMultiplier;
    
    return { results, optimal, acOnlyDegradationRate };
  }, [dcCostPerKm, acCostPerKm, batteryCapacity, replacementCost, vehicleAge, 
      annualKm, planningHorizon, dcDegradationFactor, baseDegradationRate]);
  
  // Calculate custom DC ratio costs
  const customComparison = useMemo(() => {
    const dcFraction = customDcRatio / 100;
    const acFraction = (100 - customDcRatio) / 100;
    
    const annualChargingCost = (dcFraction * dcCostPerKm + acFraction * acCostPerKm) * annualKm;
    
    const additionalDcDegradation = dcFraction * (dcDegradationFactor - 1) * baseDegradationRate;
    const totalDegradationRate = baseDegradationRate + additionalDcDegradation;
    
    const calendarAgingMultiplier = 1 + (vehicleAge * 0.05);
    const effectiveDegradationRate = totalDegradationRate * calendarAgingMultiplier;
    
    const yearsToReplacement = 30 / effectiveDegradationRate;
    const replacementsNeeded = planningHorizon / yearsToReplacement;
    const annualizedBatteryCost = (replacementCost * replacementsNeeded) / planningHorizon;
    
    const totalAnnualCost = annualChargingCost + annualizedBatteryCost;
    const totalCost = totalAnnualCost * planningHorizon;
    
    const costDifference = totalAnnualCost - optimization.optimal.totalAnnualCost;
    const costDifferenceTotal = totalCost - optimization.optimal.totalCost;
    
    return {
      annualChargingCost: Math.round(annualChargingCost),
      annualizedBatteryCost: Math.round(annualizedBatteryCost),
      totalAnnualCost: Math.round(totalAnnualCost),
      totalCost: Math.round(totalCost),
      degradationRate: effectiveDegradationRate,
      yearsToReplacement: yearsToReplacement.toFixed(1),
      costDifference: Math.round(costDifference),
      costDifferenceTotal: Math.round(costDifferenceTotal),
      degradationMultiplier: effectiveDegradationRate / optimization.acOnlyDegradationRate
    };
  }, [customDcRatio, dcCostPerKm, acCostPerKm, annualKm, planningHorizon, 
      replacementCost, vehicleAge, dcDegradationFactor, baseDegradationRate, optimization]);
  
  const handleBugReportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const subject = encodeURIComponent('Bug Report - EV Charging Optimizer');
    const body = encodeURIComponent(
      `Bug Report Details:\n\n` +
      `Description:\n${bugReport.description}\n\n` +
      `Steps to Reproduce:\n${bugReport.steps}\n\n` +
      `Expected Behavior:\n${bugReport.expected}\n\n` +
      `Actual Behavior:\n${bugReport.actual}\n\n` +
      `---\n` +
      `Browser: ${navigator.userAgent}\n` +
      `Timestamp: ${new Date().toISOString()}`
    );
    
    const mailtoLink = `mailto:bangarisairohan@gmail.com?subject=${subject}&body=${body}`;
    window.location.href = mailtoLink;
    
    // Reset form and close modal
    setBugReport({ description: '', steps: '', expected: '', actual: '' });
    setShowBugReport(false);
  };

  return (
    <div className="w-full max-w-7xl mx-auto p-3 sm:p-6 bg-gradient-to-br from-slate-50 to-blue-50 min-h-screen">
      {/* Header Section */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-xl shadow-2xl p-6 sm:p-8 mb-4 sm:mb-6 text-white relative">
        <button
          onClick={() => setShowBugReport(true)}
          className="absolute top-4 right-4 bg-white/20 hover:bg-white/30 backdrop-blur-sm p-2 sm:p-3 rounded-lg transition-colors flex items-center gap-2 text-sm sm:text-base"
          title="Report a Bug"
        >
          <Bug className="w-4 h-4 sm:w-5 sm:h-5" />
          <span className="hidden sm:inline">Report Bug</span>
        </button>
        <div className="flex items-center gap-3 sm:gap-4 mb-3 sm:mb-4 pr-20 sm:pr-32">
          <div className="bg-white/20 p-2 sm:p-3 rounded-lg backdrop-blur-sm">
            <Battery className="w-8 h-8 sm:w-10 sm:h-10" />
          </div>
          <div className="flex-1">
            <h1 className="text-2xl sm:text-4xl font-bold mb-1 sm:mb-2">EV Charging Optimizer</h1>
            <p className="text-blue-100 text-sm sm:text-base">Smart charging decisions for your electric vehicle</p>
          </div>
        </div>
        <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4 border border-white/20">
          <p className="text-sm sm:text-base leading-relaxed">
            This calculator analyzes charging costs and battery degradation to recommend the ideal 
            mix of AC (slow) and DC (fast) charging for your electric vehicle. We are trying to optimize both <strong>cost savings</strong> and <strong>battery health</strong>. 
          </p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-lg p-4 sm:p-6 mb-4 sm:mb-6">
        <div className="flex items-center gap-2 sm:gap-3 mb-4 sm:mb-6">
          <Zap className="w-6 h-6 sm:w-7 sm:h-7 text-blue-600 flex-shrink-0" />
          <h2 className="text-xl sm:text-2xl font-bold text-gray-800">Your Optimal Strategy</h2>
        </div>
        
        <div className="bg-blue-50 border-l-4 border-blue-600 p-3 sm:p-4 mb-4 sm:mb-6">
          <div className="flex items-start gap-2 sm:gap-3">
            <Zap className="w-5 h-5 sm:w-6 sm:h-6 text-blue-600 mt-1 flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-blue-900 mb-1 flex items-center flex-wrap gap-1">
                <span>Optimal Charging Strategy</span>
                <InfoTooltip content="This is your ideal mix of AC and DC charging that minimizes total cost while considering battery health and time value. The calculator balances cheap AC charging (better for battery) with fast DC charging (saves time)." />
              </h3>
              <p className="text-blue-800 flex flex-wrap items-baseline gap-2">
                <span className="font-bold text-xl sm:text-2xl">{optimization.optimal.dcRatio}% DC</span>
                <span className="text-lg">/</span>
                <span className="font-bold text-xl sm:text-2xl">{optimization.optimal.acRatio}% AC</span>
              </p>
              <div className="text-xs sm:text-sm text-blue-700 mt-2 space-y-1">
                <p className="flex items-center flex-wrap gap-1">
                  <span>Annual Cost: ₹{optimization.optimal.totalAnnualCost.toLocaleString()}</span>
                  <InfoTooltip content="Total annual cost including electricity, battery degradation, and time value. This is what you'll actually spend per year with the optimal charging strategy." />
                </p>
                <p className="flex items-center flex-wrap gap-1">
                  <span>Battery Life: {optimization.optimal.yearsToReplacement} years</span>
                  <InfoTooltip content="Estimated years until battery degrades to 70% capacity and needs replacement. Based on your usage pattern and the optimal AC/DC ratio." />
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 mb-4 sm:mb-6">
          <div className="bg-gradient-to-br from-green-50 to-green-100 p-3 sm:p-4 rounded-lg">
            <h3 className="font-semibold text-green-900 mb-2 text-sm sm:text-base flex items-center flex-wrap gap-1">
              <span>Charging Cost</span>
              <InfoTooltip content="The direct cost of electricity for charging your EV. This is calculated based on your AC and DC charging costs per km and the optimal ratio between them." />
            </h3>
            <p className="text-xl sm:text-2xl font-bold text-green-700">
              ₹{optimization.optimal.annualChargingCost.toLocaleString()}
            </p>
            <p className="text-xs sm:text-sm text-green-600">per year</p>
          </div>
          
          <div className="bg-gradient-to-br from-orange-50 to-orange-100 p-3 sm:p-4 rounded-lg">
            <h3 className="font-semibold text-orange-900 mb-2 text-sm sm:text-base flex items-center flex-wrap gap-1">
              <span>Battery Degradation Cost</span>
              <InfoTooltip content="The hidden cost of battery wear. This represents the annual cost of battery replacement spread over its lifetime. DC charging accelerates degradation, increasing this cost." />
            </h3>
            <p className="text-xl sm:text-2xl font-bold text-orange-700">
              ₹{optimization.optimal.annualizedBatteryCost.toLocaleString()}
            </p>
            <p className="text-xs sm:text-sm text-orange-600">per year (amortized)</p>
          </div>
          
          <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-3 sm:p-4 rounded-lg">
            <h3 className="font-semibold text-purple-900 mb-2 text-sm sm:text-base flex items-center flex-wrap gap-1">
              <span>Time Saved</span>
              <InfoTooltip content="Total hours saved per year by using DC fast charging instead of AC. DC charging takes ~30 minutes vs 6-8 hours for AC. This is the time benefit of your optimal charging strategy." />
            </h3>
            <p className="text-xl sm:text-2xl font-bold text-purple-700">
              {optimization.optimal.timeSavedHours} hours
            </p>
            <p className="text-xs sm:text-sm text-purple-600">saved per year</p>
          </div>
        </div>

        {/* Battery Degradation Comparison */}
        <div className="bg-gradient-to-br from-red-50 to-orange-50 rounded-xl p-4 sm:p-6 mb-4 sm:mb-6 border border-orange-200">
          <h3 className="text-lg sm:text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
            <Battery className="w-5 h-5 sm:w-6 sm:h-6 text-orange-600" />
            Battery Degradation Comparison
            <InfoTooltip content="Compare how much faster your battery degrades with the optimal charging strategy versus using only AC charging. This shows the trade-off between cost savings and battery health." />
          </h3>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
            <div className="bg-white rounded-lg p-4 border-2 border-green-300">
              <h4 className="font-semibold text-green-900 mb-2">AC Only (Baseline)</h4>
              <p className="text-2xl font-bold text-green-700 mb-1">
                {optimization.acOnlyDegradationRate.toFixed(2)}% / year
              </p>
              <p className="text-sm text-green-600">
                Battery Life: {(30 / optimization.acOnlyDegradationRate).toFixed(1)} years
              </p>
            </div>
            
            <div className="bg-white rounded-lg p-4 border-2 border-orange-300">
              <h4 className="font-semibold text-orange-900 mb-2">Optimal Strategy</h4>
              <p className="text-2xl font-bold text-orange-700 mb-1">
                {optimization.optimal.degradationRate}% / year
              </p>
              <p className="text-sm text-orange-600">
                Battery Life: {optimization.optimal.yearsToReplacement} years
              </p>
            </div>
          </div>
          
          <div className="bg-white rounded-lg p-4 border border-orange-300">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <span className="font-semibold text-gray-700">Degradation Multiplier:</span>
              <span className="text-2xl font-bold text-orange-700">
                {(parseFloat(optimization.optimal.degradationRate) / optimization.acOnlyDegradationRate).toFixed(2)}x
              </span>
            </div>
            <p className="text-sm text-gray-600 mt-2">
              Your optimal strategy degrades the battery <strong>{(parseFloat(optimization.optimal.degradationRate) / optimization.acOnlyDegradationRate).toFixed(2)}x faster</strong> than AC-only charging, 
              but saves money overall by balancing charging costs and battery replacement expenses.
            </p>
          </div>
        </div>

        {/* Cost Impact Calculator */}
        <div className="bg-white rounded-xl shadow-lg p-4 sm:p-6 mb-4 sm:mb-6 border-2 border-blue-200">
          <h3 className="text-lg sm:text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
            <Calculator className="w-5 h-5 sm:w-6 sm:h-6 text-blue-600" />
            Cost Impact Calculator
            <InfoTooltip content="Adjust the DC/AC charging ratio to see how it affects your annual costs compared to the optimal strategy. This helps you understand the financial impact of different charging choices." />
          </h3>
          
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
              DC Charging Ratio: {customDcRatio}% / AC: {100 - customDcRatio}%
              <InfoTooltip content="Slide to adjust the percentage of DC vs AC charging. See how this affects your total costs compared to the optimal strategy." />
            </label>
            <input
              type="range"
              min="0"
              max="100"
              step="5"
              value={customDcRatio}
              onChange={(e) => setCustomDcRatio(parseInt(e.target.value))}
              className="w-full"
            />
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
            <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
              <h4 className="font-semibold text-blue-900 mb-2">Your Selected Ratio</h4>
              <div className="space-y-2 text-sm">
                <p className="flex justify-between">
                  <span className="text-gray-600">Annual Cost:</span>
                  <span className="font-bold text-blue-700">₹{customComparison.totalAnnualCost.toLocaleString()}</span>
                </p>
                <p className="flex justify-between">
                  <span className="text-gray-600">Battery Life:</span>
                  <span className="font-bold text-blue-700">{customComparison.yearsToReplacement} years</span>
                </p>
                <p className="flex justify-between">
                  <span className="text-gray-600">Degradation Rate:</span>
                  <span className="font-bold text-blue-700">{customComparison.degradationRate.toFixed(2)}% / year</span>
                </p>
                <p className="flex justify-between">
                  <span className="text-gray-600">vs AC Only:</span>
                  <span className="font-bold text-blue-700">{customComparison.degradationMultiplier.toFixed(2)}x faster</span>
                </p>
              </div>
            </div>
            
            <div className={`rounded-lg p-4 border-2 ${
              customComparison.costDifference >= 0 
                ? 'bg-red-50 border-red-300' 
                : 'bg-green-50 border-green-300'
            }`}>
              <h4 className={`font-semibold mb-2 ${
                customComparison.costDifference >= 0 
                  ? 'text-red-900' 
                  : 'text-green-900'
              }`}>
                Cost Impact vs Optimal
              </h4>
              <div className="space-y-2">
                <p className={`text-2xl font-bold ${
                  customComparison.costDifference >= 0 
                    ? 'text-red-700' 
                    : 'text-green-700'
                }`}>
                  {customComparison.costDifference >= 0 ? '+' : ''}
                  ₹{Math.abs(customComparison.costDifference).toLocaleString()}
                </p>
                <p className={`text-sm font-semibold ${
                  customComparison.costDifference >= 0 
                    ? 'text-red-600' 
                    : 'text-green-600'
                }`}>
                  {customComparison.costDifference >= 0 ? 'Extra cost' : 'Savings'} per year
                </p>
                <p className="text-xs text-gray-600">
                  Over {planningHorizon} years: {customComparison.costDifferenceTotal >= 0 ? '+' : ''}
                  ₹{Math.abs(customComparison.costDifferenceTotal).toLocaleString()}
                </p>
              </div>
            </div>
          </div>
          
          {customDcRatio !== optimization.optimal.dcRatio && (
            <div className="bg-yellow-50 border border-yellow-300 rounded-lg p-3 text-sm text-yellow-800">
              <p>
                <strong>Tip:</strong> The optimal ratio is <strong>{optimization.optimal.dcRatio}% DC / {optimization.optimal.acRatio}% AC</strong>, 
                which minimizes your total annual cost at ₹{optimization.optimal.totalAnnualCost.toLocaleString()}/year.
              </p>
            </div>
          )}
        </div>

        <div className="mb-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
            <h3 className="text-lg font-semibold flex items-center gap-2">
              <TrendingUp className="w-5 h-5" />
              Cost Analysis Over DC Usage Ratio
              <InfoTooltip content="This graph shows how your total annual cost changes as you use more DC charging. The lowest point on the blue line is your optimal charging ratio. Notice how charging cost decreases with more DC, but battery degradation cost increases." />
            </h3>
          </div>
          
          <div className="bg-gray-50 p-3 rounded-lg mb-4 text-sm">
            <p className="text-gray-700 mb-2"><strong>How to read this graph:</strong></p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <div className="flex items-start gap-2">
                <div className="w-4 h-0.5 bg-blue-600 mt-2 flex-shrink-0"></div>
                <span className="text-gray-600"><strong>Blue (Total):</strong> Your combined annual cost. The dip shows the sweet spot.</span>
              </div>
              <div className="flex items-start gap-2">
                <div className="w-4 h-0.5 bg-green-600 mt-2 flex-shrink-0"></div>
                <span className="text-gray-600"><strong>Green (Charging):</strong> Goes down with more DC (cheaper per km).</span>
              </div>
              <div className="flex items-start gap-2">
                <div className="w-4 h-0.5 bg-orange-600 mt-2 flex-shrink-0"></div>
                <span className="text-gray-600"><strong>Orange (Battery):</strong> Goes up with more DC (faster degradation).</span>
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <ResponsiveContainer width="100%" height={300} minWidth={300}>
              <LineChart data={optimization.results}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="dcRatio" 
                  label={{ value: 'DC Charging %', position: 'insideBottom', offset: -5 }}
                  tick={{ fontSize: 12 }}
                />
                <YAxis 
                  label={{ value: 'Annual Cost (₹)', angle: -90, position: 'insideLeft' }}
                  tick={{ fontSize: 12 }}
                  width={80}
                />
                <Tooltip 
                  formatter={(value) => `₹${Number(value).toLocaleString()}`}
                  contentStyle={{ fontSize: '12px' }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Line type="monotone" dataKey="totalAnnualCost" stroke="#2563eb" strokeWidth={3} name="Total Annual Cost" dot={false} />
                <Line type="monotone" dataKey="annualChargingCost" stroke="#16a34a" strokeWidth={2} name="Charging Cost" dot={false} />
                <Line type="monotone" dataKey="annualizedBatteryCost" stroke="#ea580c" strokeWidth={2} name="Battery Cost" dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-lg p-4 sm:p-6">
        <h2 className="text-lg sm:text-xl font-bold mb-4 sm:mb-6 flex items-center gap-2">
          <Calculator className="w-5 h-5 sm:w-6 sm:h-6" />
          Configuration Parameters
        </h2>
        
        {/* Basic Parameters */}
        <div className="mb-4 sm:mb-6">
          <h3 className="text-base sm:text-lg font-semibold text-gray-800 mb-3 sm:mb-4 pb-2 border-b-2 border-blue-500">
            Basic Parameters
          </h3>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
            {/* Charging Costs */}
            <div className="space-y-4">
              <h4 className="font-semibold text-gray-700 flex items-center">
                Charging Costs
                <InfoTooltip content="The cost you pay per kilometer driven when using DC or AC charging. Check your electricity bill (for AC) and public charging station rates (for DC)." />
              </h4>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center">
                  DC Cost (₹/km): {dcCostPerKm.toFixed(2)}
                  <InfoTooltip content="Cost of DC fast charging per kilometer. This is typically higher due to demand charges and infrastructure costs. Example: If DC charging costs ₹40/kWh and your car gives 5 km/kWh, then ₹40/5 = ₹8/km." />
                </label>
                <input
                  type="range"
                  min="0.1"
                  max="10"
                  step="0.1"
                  value={dcCostPerKm}
                  onChange={(e) => setDcCostPerKm(parseFloat(e.target.value))}
                  className="w-full"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center">
                  AC Cost (₹/km): {acCostPerKm.toFixed(2)}
                  <InfoTooltip content="Cost of AC charging per kilometer. Usually cheaper as it's done at home. Example: If home electricity is ₹8/kWh and your car gives 5 km/kWh, then ₹8/5 = ₹1.6/km." />
                </label>
                <input
                  type="range"
                  min="0.1"
                  max="10"
                  step="0.1"
                  value={acCostPerKm}
                  onChange={(e) => setAcCostPerKm(parseFloat(e.target.value))}
                  className="w-full"
                />
              </div>
            </div>

            {/* Battery Specs */}
            <div className="space-y-4">
              <h4 className="font-semibold text-gray-700 flex items-center">
                Battery Specs
                <InfoTooltip content="Your vehicle's battery specifications. Check your car's manual or specifications sheet for these values." />
              </h4>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center">
                  Battery Capacity (kWh): {batteryCapacity}
                  <InfoTooltip content="The total energy storage capacity of your battery pack. Common values: Small EVs (30-40 kWh), Mid-size (50-65 kWh), Large SUVs (75-100 kWh)." />
                </label>
                <input
                  type="range"
                  min="30"
                  max="100"
                  step="5"
                  value={batteryCapacity}
                  onChange={(e) => setBatteryCapacity(parseInt(e.target.value))}
                  className="w-full"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center">
                  Replacement Cost (₹): {replacementCost.toLocaleString()}
                  <InfoTooltip content="Estimated cost to replace the battery pack when it degrades to 70% capacity. Typically ₹12,000-18,000 per kWh. Contact your dealer for accurate estimates." />
                </label>
                <input
                  type="range"
                  min="200000"
                  max="2000000"
                  step="50000"
                  value={replacementCost}
                  onChange={(e) => setReplacementCost(parseInt(e.target.value))}
                  className="w-full"
                />
              </div>
            </div>

            {/* Usage Parameters */}
            <div className="space-y-4">
              <h4 className="font-semibold text-gray-700 flex items-center">
                Usage Details
                <InfoTooltip content="Information about how you use your vehicle - driving distance and current age." />
              </h4>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center">
                  Annual Distance (km): {annualKm.toLocaleString()}
                  <InfoTooltip content="How many kilometers you expect to drive per year. Average Indian driver: 12,000-15,000 km/year. City-only: 8,000-12,000 km. Highway commuters: 20,000+ km." />
                </label>
                <input
                  type="range"
                  min="5000"
                  max="30000"
                  step="1000"
                  value={annualKm}
                  onChange={(e) => setAnnualKm(parseInt(e.target.value))}
                  className="w-full"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center">
                  Vehicle Age (years): {vehicleAge}
                  <InfoTooltip content="Current age of your vehicle. Older batteries degrade faster (5% additional degradation per year of age). New vehicle = 0, 3-year-old = 3." />
                </label>
                <input
                  type="range"
                  min="0"
                  max="10"
                  step="1"
                  value={vehicleAge}
                  onChange={(e) => setVehicleAge(parseInt(e.target.value))}
                  className="w-full"
                />
              </div>
            </div>

            {/* Planning Horizon */}
            <div className="space-y-4">
              <h4 className="font-semibold text-gray-700 flex items-center">
                Planning Horizon
                <InfoTooltip content="How long you plan to own the vehicle." />
              </h4>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center">
                  Planning Horizon (years): {planningHorizon}
                  <InfoTooltip content="How many years you plan to own/use this vehicle. This affects how battery replacement costs are calculated. Typical: 5-10 years." />
                </label>
                <input
                  type="range"
                  min="3"
                  max="15"
                  step="1"
                  value={planningHorizon}
                  onChange={(e) => setPlanningHorizon(parseInt(e.target.value))}
                  className="w-full"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Advanced Parameters Toggle */}
        <button
          onClick={() => setShowAdvanced(!showAdvanced)}
          className="w-full py-2 sm:py-3 px-3 sm:px-4 bg-gray-100 hover:bg-gray-200 rounded-lg font-semibold text-gray-700 flex items-center justify-between transition-colors text-sm sm:text-base"
        >
          <span className="flex items-center gap-2">
            Advanced Parameters
            <InfoTooltip content="Fine-tune battery degradation calculations. Default values work well for most modern EVs. Only adjust if you understand battery degradation mechanics." />
          </span>
          {showAdvanced ? <ChevronUp className="w-4 h-4 sm:w-5 sm:h-5" /> : <ChevronDown className="w-4 h-4 sm:w-5 sm:h-5" />}
        </button>

        {/* Advanced Parameters Content */}
        {showAdvanced && (
          <div className="mt-4 sm:mt-6 p-4 sm:p-6 bg-gray-50 rounded-lg">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
              <div className="space-y-4">
                <h4 className="font-semibold text-gray-700 flex items-center">
                  Battery Degradation Settings
                </h4>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center">
                    DC Degradation Factor: {dcDegradationFactor.toFixed(1)}x
                    <InfoTooltip content="How much MORE degradation DC charging causes vs AC. Research shows 2.0-2.5x for normal use, 3.0x+ for heavy DC use in hot climates. NMC batteries: 2.5x, LFP batteries: 1.8-2.0x." />
                  </label>
                  <input
                    type="range"
                    min="1.5"
                    max="4"
                    step="0.1"
                    value={dcDegradationFactor}
                    onChange={(e) => setDcDegradationFactor(parseFloat(e.target.value))}
                    className="w-full"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Lower (1.5-2.0): LFP battery or minimal DC use | Higher (2.5-3.5): NMC battery with frequent DC use
                  </p>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center">
                    Base Degradation (%/year): {baseDegradationRate.toFixed(1)}
                    <InfoTooltip content="Natural battery degradation under ideal conditions (AC only, 20-80% charge, moderate temps). Check warranty: 70% after 8 years = 3.75%/year, 80% after 8 years = 2.5%/year. Most modern EVs: 2-3%/year." />
                  </label>
                  <input
                    type="range"
                    min="1"
                    max="5"
                    step="0.1"
                    value={baseDegradationRate}
                    onChange={(e) => setBaseDegradationRate(parseFloat(e.target.value))}
                    className="w-full"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Lower (1.5-2.5): LFP or new EV with excellent thermal management | Higher (3-4): Older chemistry or hot climate
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-4 p-3 sm:p-4 bg-blue-50 rounded-lg border border-blue-200">
              <h5 className="font-semibold text-blue-900 mb-2 text-sm sm:text-base">Quick Guide for Advanced Settings</h5>
              <div className="text-xs sm:text-sm text-blue-800 space-y-1">
                <p><strong>Most users should use:</strong> DC Factor: 2.0-2.5, Base Degradation: 2.5%</p>
                <p><strong>Hot climate or heavy DC use:</strong> DC Factor: 2.5-3.0, Base Degradation: 3.0%</p>
                <p><strong>LFP battery (BYD, Tesla SR):</strong> DC Factor: 1.8-2.0, Base Degradation: 2.0%</p>
                <p><strong>Older vehicle (3+ years):</strong> Increase vehicle age parameter accordingly</p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Bug Report Modal */}
      {showBugReport && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-gradient-to-r from-blue-600 to-indigo-700 text-white p-4 sm:p-6 rounded-t-xl flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Bug className="w-6 h-6" />
                <h2 className="text-xl sm:text-2xl font-bold">Report a Bug</h2>
              </div>
              <button
                onClick={() => {
                  setShowBugReport(false);
                  setBugReport({ description: '', steps: '', expected: '', actual: '' });
                }}
                className="bg-white/20 hover:bg-white/30 p-2 rounded-lg transition-colors"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <form onSubmit={handleBugReportSubmit} className="p-4 sm:p-6 space-y-4">
              <div>
                <label htmlFor="bug-description" className="block text-sm font-medium text-gray-700 mb-2">
                  Bug Description <span className="text-red-500">*</span>
                </label>
                <textarea
                  id="bug-description"
                  required
                  value={bugReport.description}
                  onChange={(e) => setBugReport({ ...bugReport, description: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                  rows={3}
                  placeholder="Briefly describe the bug you encountered..."
                />
              </div>
              
              <div>
                <label htmlFor="bug-steps" className="block text-sm font-medium text-gray-700 mb-2">
                  Steps to Reproduce
                </label>
                <textarea
                  id="bug-steps"
                  value={bugReport.steps}
                  onChange={(e) => setBugReport({ ...bugReport, steps: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                  rows={3}
                  placeholder="1. Go to...&#10;2. Click on...&#10;3. See error..."
                />
              </div>
              
              <div>
                <label htmlFor="bug-expected" className="block text-sm font-medium text-gray-700 mb-2">
                  Expected Behavior
                </label>
                <textarea
                  id="bug-expected"
                  value={bugReport.expected}
                  onChange={(e) => setBugReport({ ...bugReport, expected: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                  rows={2}
                  placeholder="What should have happened?"
                />
              </div>
              
              <div>
                <label htmlFor="bug-actual" className="block text-sm font-medium text-gray-700 mb-2">
                  Actual Behavior
                </label>
                <textarea
                  id="bug-actual"
                  value={bugReport.actual}
                  onChange={(e) => setBugReport({ ...bugReport, actual: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                  rows={2}
                  placeholder="What actually happened?"
                />
              </div>
              
              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowBugReport(false);
                    setBugReport({ description: '', steps: '', expected: '', actual: '' });
                  }}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-700 text-white rounded-lg hover:from-blue-700 hover:to-indigo-800 transition-colors font-medium"
                >
                  Send Report
                </button>
              </div>
              
              <p className="text-xs text-gray-500 text-center">
                This will open your email client to send the bug report!
              </p>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default EVChargingOptimizer;

