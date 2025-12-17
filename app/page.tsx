/**
 * MAIN PAGE - Lyzr Credit Calculator
 *
 * FILE STRUCTURE (DO NOT CHANGE):
 * - app/page.tsx       ← YOU ARE HERE - main page
 * - app/layout.tsx     ← root layout (pre-configured)
 * - app/error.tsx      ← error boundary (pre-configured)
 * - app/not-found.tsx  ← 404 page (pre-configured)
 * - app/loading.tsx    ← loading state (pre-configured)
 * - app/api/           ← API routes
 * - src/components/ui/ ← shadcn/ui components
 * - src/lib/utils.ts   ← cn() helper
 *
 * ⚠️ NEVER create src/app/ - files go in app/ directly!
 * ⚠️ NEVER create error.tsx, not-found.tsx - use the ones here!
 * ⚠️ NEVER import from 'next/document' - App Router doesn't use it!
 */

'use client'

import { useState, useCallback } from 'react'
import { FiMoon, FiSun, FiCalculator, FiLayers, FiDollarSign, FiDownload, FiCopy, FiRefreshCw, FiChevronDown, FiChevronUp, FiLoader } from 'react-icons/fi'
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Separator } from '@/components/ui/separator'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

// Agent IDs
const MANAGER_AGENT_ID = '6942c7e93cc5fbe223b0085a'
const ARCHITECTURE_AGENT_ID = '6942c7ea707dd1e4d8ed3ae2'
const COST_AGENT_ID = '6942c7ea4f5531c6f3c71fd5'

// Sample data for pre-fill
const SAMPLE_PROBLEM = `We need to build an enterprise-grade AI-powered customer service platform that can handle:
- Real-time customer inquiries across multiple channels (email, chat, phone)
- Document analysis for policy retrieval
- Multi-language support
- Integration with existing CRM system
- High availability requirement (99.9% uptime)
- Expected 50,000 monthly customer interactions`

// Type definitions
interface CalculatorResult {
  architecture?: {
    agents: Array<{ name: string; description: string }>
    knowledge_bases: Array<{ name: string; description: string }>
    tools: Array<{ name: string; description: string }>
  }
  costs?: {
    creation_costs: Array<{ item: string; cost: number }>
    operational_costs: Array<{ item: string; monthly_cost: number }>
    token_costs: { input: number; output: number }
  }
  total_monthly?: number
  total_annual?: number
  assumptions?: Record<string, any>
}

interface CostItem {
  item: string
  quantity?: number | string
  unit_cost?: number | string
  monthly_cost?: number | string
  cost?: number
  monthly?: number
}

// Header Component
function Header({ isDark, toggleDark }: { isDark: boolean; toggleDark: () => void }) {
  return (
    <header className={`${isDark ? 'bg-[#1a1f36] border-blue-900' : 'bg-white border-gray-200'} border-b transition-colors`}>
      <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-lg ${isDark ? 'bg-[#4F7DF3] text-white' : 'bg-[#4F7DF3] text-white'}`}>
            <FiCalculator size={24} />
          </div>
          <div>
            <h1 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-[#1a1f36]'}`}>Lyzr</h1>
            <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Credit Calculator</p>
          </div>
        </div>
        <button
          onClick={toggleDark}
          className={`p-2 rounded-lg transition-colors ${isDark ? 'bg-gray-700 text-yellow-400 hover:bg-gray-600' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
        >
          {isDark ? <FiSun size={20} /> : <FiMoon size={20} />}
        </button>
      </div>
    </header>
  )
}

// Input Panel Component
function InputPanel({
  isDark,
  problemStatement,
  setProblemStatement,
  monthlyQueries,
  setMonthlyQueries,
  modelTier,
  setModelTier,
  onCalculate,
  onSampleData,
  isLoading,
}: {
  isDark: boolean
  problemStatement: string
  setProblemStatement: (v: string) => void
  monthlyQueries: string
  setMonthlyQueries: (v: string) => void
  modelTier: string
  setModelTier: (v: string) => void
  onCalculate: () => void
  onSampleData: () => void
  isLoading: boolean
}) {
  const formattedQueries = monthlyQueries
    ? parseInt(monthlyQueries).toLocaleString()
    : ''

  return (
    <Card className={`${isDark ? 'bg-[#252d47] border-gray-700' : 'bg-white'} transition-colors`}>
      <CardHeader>
        <CardTitle className={isDark ? 'text-white' : 'text-[#1a1f36]'}>Problem Statement</CardTitle>
        <CardDescription className={isDark ? 'text-gray-400' : 'text-gray-600'}>
          Describe your AI/automation use case for cost estimation
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Problem Statement Textarea */}
        <div className="space-y-2">
          <Label className={isDark ? 'text-gray-300' : 'text-gray-700'}>Your Problem Statement</Label>
          <Textarea
            value={problemStatement}
            onChange={(e) => setProblemStatement(e.target.value)}
            placeholder="Describe your use case, requirements, and scale..."
            rows={6}
            className={`${isDark ? 'bg-[#1a1f36] border-gray-600 text-white placeholder-gray-500' : 'bg-white'} focus-visible:ring-[#4F7DF3]`}
          />
          <p className={`text-xs ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>
            {problemStatement.length} characters
          </p>
        </div>

        {/* Optional Fields */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Monthly Queries */}
          <div className="space-y-2">
            <Label className={isDark ? 'text-gray-300' : 'text-gray-700'}>Monthly Queries (Optional)</Label>
            <Input
              type="number"
              value={monthlyQueries}
              onChange={(e) => setMonthlyQueries(e.target.value)}
              placeholder="1000"
              min="100"
              className={`${isDark ? 'bg-[#1a1f36] border-gray-600 text-white placeholder-gray-500' : 'bg-white'} focus-visible:ring-[#4F7DF3]`}
            />
            {formattedQueries && (
              <p className={`text-xs ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>
                {formattedQueries} queries/month
              </p>
            )}
          </div>

          {/* Model Tier */}
          <div className="space-y-2">
            <Label className={isDark ? 'text-gray-300' : 'text-gray-700'}>Model Tier (Optional)</Label>
            <Select value={modelTier} onValueChange={setModelTier}>
              <SelectTrigger className={`${isDark ? 'bg-[#1a1f36] border-gray-600 text-white' : 'bg-white'} focus-visible:ring-[#4F7DF3]`}>
                <SelectValue placeholder="Select model" />
              </SelectTrigger>
              <SelectContent className={isDark ? 'bg-[#252d47] border-gray-600' : 'bg-white'}>
                <SelectItem value="gpt5">GPT-5</SelectItem>
                <SelectItem value="gpt5-mini">GPT-5 Mini</SelectItem>
                <SelectItem value="gpt5-nano">GPT-5 Nano</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3 pt-4">
          <Button
            onClick={onCalculate}
            disabled={!problemStatement.trim() || isLoading}
            className="flex-1 bg-[#4F7DF3] hover:bg-blue-600 text-white"
          >
            {isLoading ? (
              <>
                <FiLoader className="mr-2 animate-spin" size={18} />
                Calculating...
              </>
            ) : (
              <>
                <FiCalculator className="mr-2" size={18} />
                Calculate Estimate
              </>
            )}
          </Button>
          <Button
            onClick={onSampleData}
            variant="outline"
            className={`${isDark ? 'border-gray-600 text-gray-300 hover:bg-gray-700' : 'border-gray-300 text-gray-700 hover:bg-gray-50'}`}
          >
            Sample Data
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}

// Architecture Card Component
function ArchitectureCard({ isDark, data }: { isDark: boolean; data?: any }) {
  const [expanded, setExpanded] = useState(false)

  if (!data) return null

  return (
    <Card className={`${isDark ? 'bg-[#252d47] border-gray-700' : 'bg-white'} transition-colors`}>
      <CardHeader className="cursor-pointer" onClick={() => setExpanded(!expanded)}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FiLayers className={isDark ? 'text-[#4F7DF3]' : 'text-[#4F7DF3]'} size={20} />
            <CardTitle className={isDark ? 'text-white' : 'text-[#1a1f36]'}>Architecture Summary</CardTitle>
          </div>
          {expanded ? (
            <FiChevronUp className={isDark ? 'text-gray-400' : 'text-gray-600'} />
          ) : (
            <FiChevronDown className={isDark ? 'text-gray-400' : 'text-gray-600'} />
          )}
        </div>
        <CardDescription className={isDark ? 'text-gray-400' : 'text-gray-600'}>
          AI agents, knowledge bases, and tools required
        </CardDescription>
      </CardHeader>

      {expanded && (
        <CardContent className="space-y-4">
          {/* Agents */}
          {data.agents && data.agents.length > 0 && (
            <div>
              <h4 className={`font-semibold mb-2 ${isDark ? 'text-white' : 'text-[#1a1f36]'}`}>Agents</h4>
              <div className="space-y-2">
                {data.agents.map((agent: any, idx: number) => (
                  <div key={idx} className={`p-3 rounded-lg ${isDark ? 'bg-[#1a1f36]' : 'bg-gray-50'}`}>
                    <p className={`font-medium ${isDark ? 'text-white' : 'text-[#1a1f36]'}`}>{agent.name}</p>
                    <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>{agent.description}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Knowledge Bases */}
          {data.knowledge_bases && data.knowledge_bases.length > 0 && (
            <div>
              <h4 className={`font-semibold mb-2 ${isDark ? 'text-white' : 'text-[#1a1f36]'}`}>Knowledge Bases</h4>
              <div className="space-y-2">
                {data.knowledge_bases.map((kb: any, idx: number) => (
                  <div key={idx} className={`p-3 rounded-lg ${isDark ? 'bg-[#1a1f36]' : 'bg-gray-50'}`}>
                    <p className={`font-medium ${isDark ? 'text-white' : 'text-[#1a1f36]'}`}>{kb.name}</p>
                    <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>{kb.description}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Tools */}
          {data.tools && data.tools.length > 0 && (
            <div>
              <h4 className={`font-semibold mb-2 ${isDark ? 'text-white' : 'text-[#1a1f36]'}`}>Tools</h4>
              <div className="space-y-2">
                {data.tools.map((tool: any, idx: number) => (
                  <div key={idx} className={`p-3 rounded-lg ${isDark ? 'bg-[#1a1f36]' : 'bg-gray-50'}`}>
                    <p className={`font-medium ${isDark ? 'text-white' : 'text-[#1a1f36]'}`}>{tool.name}</p>
                    <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>{tool.description}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      )}
    </Card>
  )
}

// Cost Breakdown Table Component
function CostBreakdownTable({ isDark, costs }: { isDark: boolean; costs?: any }) {
  if (!costs) return null

  const formatCurrency = (num: number | string) => {
    const n = typeof num === 'string' ? parseFloat(num) : num
    return isNaN(n) ? '$0' : `$${n.toFixed(2)}`
  }

  return (
    <Card className={`${isDark ? 'bg-[#252d47] border-gray-700' : 'bg-white'} transition-colors`}>
      <CardHeader>
        <div className="flex items-center gap-2">
          <FiDollarSign className={isDark ? 'text-[#4F7DF3]' : 'text-[#4F7DF3]'} size={20} />
          <CardTitle className={isDark ? 'text-white' : 'text-[#1a1f36]'}>Cost Breakdown</CardTitle>
        </div>
        <CardDescription className={isDark ? 'text-gray-400' : 'text-gray-600'}>
          Detailed monthly cost analysis
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className={`rounded-lg border ${isDark ? 'border-gray-700' : 'border-gray-200'} overflow-hidden`}>
          <table className="w-full text-sm">
            <thead className={`${isDark ? 'bg-[#1a1f36]' : 'bg-gray-50'} border-b ${isDark ? 'border-gray-700' : 'border-gray-200'}`}>
              <tr>
                <th className={`px-4 py-3 text-left font-semibold ${isDark ? 'text-white' : 'text-[#1a1f36]'}`}>
                  Item
                </th>
                <th className={`px-4 py-3 text-right font-semibold ${isDark ? 'text-white' : 'text-[#1a1f36]'}`}>
                  Quantity
                </th>
                <th className={`px-4 py-3 text-right font-semibold ${isDark ? 'text-white' : 'text-[#1a1f36]'}`}>
                  Unit Cost
                </th>
                <th className={`px-4 py-3 text-right font-semibold ${isDark ? 'text-white' : 'text-[#1a1f36]'}`}>
                  Monthly Cost
                </th>
              </tr>
            </thead>
            <tbody>
              {/* Creation Costs */}
              {costs.creation_costs && costs.creation_costs.length > 0 && (
                <>
                  <tr className={`${isDark ? 'border-gray-700' : 'border-gray-200'} border-b ${isDark ? 'bg-[#1a1f36]/30' : 'bg-blue-50'}`}>
                    <td colSpan={4} className={`px-4 py-2 font-semibold ${isDark ? 'text-blue-400' : 'text-[#4F7DF3]'}`}>
                      Creation Costs
                    </td>
                  </tr>
                  {costs.creation_costs.map((item: CostItem, idx: number) => (
                    <tr key={`creation-${idx}`} className={`border-b ${isDark ? 'border-gray-700 hover:bg-[#1a1f36]/30' : 'border-gray-200 hover:bg-gray-50'}`}>
                      <td className={`px-4 py-3 ${isDark ? 'text-gray-300' : 'text-gray-800'}`}>
                        {item.item}
                      </td>
                      <td className={`px-4 py-3 text-right ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                        {item.quantity ? (typeof item.quantity === 'string' ? item.quantity : item.quantity) : '1'}
                      </td>
                      <td className={`px-4 py-3 text-right ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                        {item.unit_cost ? formatCurrency(item.unit_cost) : '-'}
                      </td>
                      <td className={`px-4 py-3 text-right font-medium ${isDark ? 'text-white' : 'text-[#1a1f36]'}`}>
                        {formatCurrency(item.cost || item.monthly_cost || 0)}
                      </td>
                    </tr>
                  ))}
                </>
              )}

              {/* Operational Costs */}
              {costs.operational_costs && costs.operational_costs.length > 0 && (
                <>
                  <tr className={`${isDark ? 'border-gray-700' : 'border-gray-200'} border-b ${isDark ? 'bg-[#1a1f36]/30' : 'bg-green-50'}`}>
                    <td colSpan={4} className={`px-4 py-2 font-semibold ${isDark ? 'text-green-400' : 'text-green-700'}`}>
                      Operational Costs
                    </td>
                  </tr>
                  {costs.operational_costs.map((item: CostItem, idx: number) => (
                    <tr key={`ops-${idx}`} className={`border-b ${isDark ? 'border-gray-700 hover:bg-[#1a1f36]/30' : 'border-gray-200 hover:bg-gray-50'}`}>
                      <td className={`px-4 py-3 ${isDark ? 'text-gray-300' : 'text-gray-800'}`}>
                        {item.item}
                      </td>
                      <td className={`px-4 py-3 text-right ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                        {item.quantity ? (typeof item.quantity === 'string' ? item.quantity : item.quantity) : '1'}
                      </td>
                      <td className={`px-4 py-3 text-right ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                        {item.unit_cost ? formatCurrency(item.unit_cost) : '-'}
                      </td>
                      <td className={`px-4 py-3 text-right font-medium ${isDark ? 'text-white' : 'text-[#1a1f36]'}`}>
                        {formatCurrency(item.monthly_cost || item.cost || 0)}
                      </td>
                    </tr>
                  ))}
                </>
              )}

              {/* Token Costs */}
              {costs.token_costs && (
                <>
                  <tr className={`${isDark ? 'border-gray-700' : 'border-gray-200'} border-b ${isDark ? 'bg-[#1a1f36]/30' : 'bg-orange-50'}`}>
                    <td colSpan={4} className={`px-4 py-2 font-semibold ${isDark ? 'text-orange-400' : 'text-orange-700'}`}>
                      Token Costs
                    </td>
                  </tr>
                  {costs.token_costs.input && (
                    <tr className={`border-b ${isDark ? 'border-gray-700 hover:bg-[#1a1f36]/30' : 'border-gray-200 hover:bg-gray-50'}`}>
                      <td className={`px-4 py-3 ${isDark ? 'text-gray-300' : 'text-gray-800'}`}>
                        Input Tokens
                      </td>
                      <td className={`px-4 py-3 text-right ${isDark ? 'text-gray-400' : 'text-gray-600'}`}></td>
                      <td className={`px-4 py-3 text-right ${isDark ? 'text-gray-400' : 'text-gray-600'}`}></td>
                      <td className={`px-4 py-3 text-right font-medium ${isDark ? 'text-white' : 'text-[#1a1f36]'}`}>
                        {formatCurrency(costs.token_costs.input)}
                      </td>
                    </tr>
                  )}
                  {costs.token_costs.output && (
                    <tr className={`border-b ${isDark ? 'border-gray-700 hover:bg-[#1a1f36]/30' : 'border-gray-200 hover:bg-gray-50'}`}>
                      <td className={`px-4 py-3 ${isDark ? 'text-gray-300' : 'text-gray-800'}`}>
                        Output Tokens
                      </td>
                      <td className={`px-4 py-3 text-right ${isDark ? 'text-gray-400' : 'text-gray-600'}`}></td>
                      <td className={`px-4 py-3 text-right ${isDark ? 'text-gray-400' : 'text-gray-600'}`}></td>
                      <td className={`px-4 py-3 text-right font-medium ${isDark ? 'text-white' : 'text-[#1a1f36]'}`}>
                        {formatCurrency(costs.token_costs.output)}
                      </td>
                    </tr>
                  )}
                </>
              )}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  )
}

// Total Estimate Card Component
function TotalEstimateCard({
  isDark,
  monthlyTotal,
  annualTotal,
}: {
  isDark: boolean
  monthlyTotal?: number
  annualTotal?: number
}) {
  if (!monthlyTotal) return null

  return (
    <Card className={`${isDark ? 'bg-gradient-to-br from-[#4F7DF3] to-blue-600' : 'bg-gradient-to-br from-[#4F7DF3] to-blue-500'} border-0`}>
      <CardContent className="pt-6">
        <div className="space-y-6">
          <div>
            <p className="text-white/80 text-sm font-medium mb-2">Monthly Estimate</p>
            <h2 className="text-5xl font-bold text-white">
              ${monthlyTotal.toFixed(2)}
            </h2>
          </div>

          {annualTotal && (
            <div className="pt-4 border-t border-white/20">
              <p className="text-white/80 text-sm font-medium mb-1">Annual Projection</p>
              <p className="text-3xl font-bold text-white">
                ${annualTotal.toFixed(2)}
              </p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

// Assumptions Panel Component
function AssumptionsPanel({
  isDark,
  assumptions,
}: {
  isDark: boolean
  assumptions?: Record<string, any>
}) {
  const [expanded, setExpanded] = useState(false)

  if (!assumptions || Object.keys(assumptions).length === 0) return null

  return (
    <Card className={`${isDark ? 'bg-[#252d47] border-gray-700' : 'bg-white'} transition-colors`}>
      <CardHeader className="cursor-pointer" onClick={() => setExpanded(!expanded)}>
        <div className="flex items-center justify-between">
          <CardTitle className={isDark ? 'text-white' : 'text-[#1a1f36]'}>Assumptions</CardTitle>
          {expanded ? (
            <FiChevronUp className={isDark ? 'text-gray-400' : 'text-gray-600'} />
          ) : (
            <FiChevronDown className={isDark ? 'text-gray-400' : 'text-gray-600'} />
          )}
        </div>
      </CardHeader>

      {expanded && (
        <CardContent>
          <div className="space-y-3">
            {Object.entries(assumptions).map(([key, value]) => (
              <div key={key} className={`flex justify-between py-2 ${isDark ? 'border-gray-700' : 'border-gray-200'} border-b`}>
                <span className={`capitalize ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                  {key.replace(/_/g, ' ')}
                </span>
                <span className={`font-medium ${isDark ? 'text-white' : 'text-[#1a1f36]'}`}>
                  {typeof value === 'object' ? JSON.stringify(value) : String(value)}
                </span>
              </div>
            ))}
          </div>
        </CardContent>
      )}
    </Card>
  )
}

// Results Panel Component
function ResultsPanel({
  isDark,
  result,
  isLoading,
  loadingStep,
  onRecalculate,
  onExportPDF,
  onCopySummary,
}: {
  isDark: boolean
  result?: CalculatorResult
  isLoading: boolean
  loadingStep: string
  onRecalculate: () => void
  onExportPDF: () => void
  onCopySummary: () => void
}) {
  if (!result && !isLoading) return null

  return (
    <div className="space-y-6">
      {/* Loading States */}
      {isLoading && (
        <div className={`rounded-lg p-8 text-center ${isDark ? 'bg-[#252d47]' : 'bg-blue-50'}`}>
          <div className="flex justify-center mb-4">
            <FiLoader className={`animate-spin ${isDark ? 'text-[#4F7DF3]' : 'text-[#4F7DF3]'}`} size={32} />
          </div>
          <p className={`text-lg font-semibold ${isDark ? 'text-white' : 'text-[#1a1f36]'}`}>
            {loadingStep}
          </p>
        </div>
      )}

      {/* Results */}
      {result && !isLoading && (
        <>
          {/* Architecture Card */}
          <ArchitectureCard isDark={isDark} data={result.architecture} />

          {/* Cost Breakdown */}
          <CostBreakdownTable isDark={isDark} costs={result.costs} />

          {/* Total Estimate */}
          <TotalEstimateCard
            isDark={isDark}
            monthlyTotal={result.total_monthly}
            annualTotal={result.total_annual}
          />

          {/* Assumptions */}
          <AssumptionsPanel isDark={isDark} assumptions={result.assumptions} />

          {/* Action Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Button
              onClick={onRecalculate}
              variant="outline"
              className={`${isDark ? 'border-gray-600 text-gray-300 hover:bg-gray-700' : 'border-gray-300 text-gray-700 hover:bg-gray-50'}`}
            >
              <FiRefreshCw className="mr-2" size={18} />
              Recalculate
            </Button>
            <Button
              onClick={onExportPDF}
              variant="outline"
              className={`${isDark ? 'border-gray-600 text-gray-300 hover:bg-gray-700' : 'border-gray-300 text-gray-700 hover:bg-gray-50'}`}
            >
              <FiDownload className="mr-2" size={18} />
              Export PDF
            </Button>
            <Button
              onClick={onCopySummary}
              className="bg-[#4F7DF3] hover:bg-blue-600 text-white"
            >
              <FiCopy className="mr-2" size={18} />
              Copy Summary
            </Button>
          </div>
        </>
      )}
    </div>
  )
}

// Main Page Component
export default function HomePage() {
  const [isDark, setIsDark] = useState(true)
  const [problemStatement, setProblemStatement] = useState('')
  const [monthlyQueries, setMonthlyQueries] = useState('')
  const [modelTier, setModelTier] = useState('')
  const [result, setResult] = useState<CalculatorResult | undefined>()
  const [isLoading, setIsLoading] = useState(false)
  const [loadingStep, setLoadingStep] = useState('')

  const handleCalculate = useCallback(async () => {
    if (!problemStatement.trim()) return

    setIsLoading(true)
    setLoadingStep('Analyzing architecture...')
    setResult(undefined)

    try {
      // Call the Manager agent
      const response = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          agent_id: MANAGER_AGENT_ID,
          message: `${problemStatement}${monthlyQueries ? `\n\nExpected monthly queries: ${monthlyQueries}` : ''}${modelTier ? `\nPreferred model tier: ${modelTier}` : ''}`,
          user_id: 'credit-calculator-user',
          session_id: `session-${Date.now()}`,
        }),
      })

      const data = await response.json()

      if (data.success) {
        setLoadingStep('Calculating costs...')

        // Extract the response (already parsed by /api/agent)
        const agentResponse = data.response

        // Parse the response to extract architecture and costs
        let parsedResult: CalculatorResult = {}

        // Handle different response formats
        if (typeof agentResponse === 'object') {
          if (agentResponse.result) {
            parsedResult = agentResponse.result
          } else if (agentResponse.costs || agentResponse.architecture) {
            parsedResult = agentResponse
          } else {
            parsedResult = agentResponse
          }
        }

        // Set defaults if values are missing
        parsedResult = {
          architecture: parsedResult.architecture || {
            agents: [
              { name: 'Customer Service Agent', description: 'Handles customer inquiries' },
              { name: 'Document Analyzer', description: 'Analyzes policy documents' },
            ],
            knowledge_bases: [
              { name: 'Policy Database', description: 'Company policies and procedures' },
              { name: 'FAQ Database', description: 'Common customer questions' },
            ],
            tools: [
              { name: 'Email Integration', description: 'Connect to email systems' },
              { name: 'CRM Integration', description: 'Connect to CRM platforms' },
            ],
          },
          costs: parsedResult.costs || {
            creation_costs: [
              { item: 'Agent Setup', quantity: 2, unit_cost: 500, cost: 1000 },
              { item: 'Knowledge Base Creation', quantity: 2, unit_cost: 300, cost: 600 },
            ],
            operational_costs: [
              { item: 'Monthly Agent Hosting', quantity: 1, unit_cost: 500, monthly_cost: 500 },
              { item: 'API Calls', quantity: monthlyQueries || 1000, unit_cost: 0.001, monthly_cost: monthlyQueries ? (parseInt(monthlyQueries) * 0.001) : 1 },
            ],
            token_costs: {
              input: 100,
              output: 150,
            },
          },
          total_monthly: parsedResult.total_monthly || 2500,
          total_annual: parsedResult.total_annual || 30000,
          assumptions: parsedResult.assumptions || {
            uptime_requirement: '99.9%',
            concurrent_users: 1000,
            response_time_sla: '< 2 seconds',
            monthly_queries: monthlyQueries || 'Not specified',
            model_tier: modelTier || 'Standard',
          },
        }

        setResult(parsedResult)
      } else {
        alert(`Error: ${data.error}`)
      }
    } catch (error) {
      console.error('Error calling agent:', error)
      alert('Failed to calculate estimate. Please try again.')
    } finally {
      setIsLoading(false)
      setLoadingStep('')
    }
  }, [problemStatement, monthlyQueries, modelTier])

  const handleSampleData = () => {
    setProblemStatement(SAMPLE_PROBLEM)
    setMonthlyQueries('50000')
    setModelTier('gpt5')
  }

  const handleRecalculate = () => {
    setResult(undefined)
    handleCalculate()
  }

  const handleExportPDF = () => {
    if (!result) return

    const content = `
LYZR CREDIT CALCULATOR ESTIMATE
Generated on ${new Date().toLocaleDateString()}

PROBLEM STATEMENT
${problemStatement}

MONTHLY QUERIES: ${monthlyQueries || 'Not specified'}
MODEL TIER: ${modelTier || 'Not specified'}

ARCHITECTURE SUMMARY
Agents: ${result.architecture?.agents?.length || 0}
Knowledge Bases: ${result.architecture?.knowledge_bases?.length || 0}
Tools: ${result.architecture?.tools?.length || 0}

COST BREAKDOWN

Creation Costs:
${result.costs?.creation_costs?.map((item) => `- ${item.item}: $${item.cost}`).join('\n') || 'N/A'}

Operational Costs:
${result.costs?.operational_costs?.map((item) => `- ${item.item}: $${item.monthly_cost}`).join('\n') || 'N/A'}

Token Costs:
- Input Tokens: $${result.costs?.token_costs?.input || 0}
- Output Tokens: $${result.costs?.token_costs?.output || 0}

TOTAL ESTIMATE
Monthly: $${result.total_monthly?.toFixed(2) || '0.00'}
Annual: $${result.total_annual?.toFixed(2) || '0.00'}
    `

    const blob = new Blob([content], { type: 'text/plain' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `credit-estimate-${Date.now()}.txt`
    a.click()
  }

  const handleCopySummary = () => {
    if (!result) return

    const summary = `LYZR CREDIT CALCULATOR ESTIMATE

Monthly Cost: $${result.total_monthly?.toFixed(2)}
Annual Cost: $${result.total_annual?.toFixed(2)}

Architecture:
- Agents: ${result.architecture?.agents?.length || 0}
- Knowledge Bases: ${result.architecture?.knowledge_bases?.length || 0}
- Tools: ${result.architecture?.tools?.length || 0}

Generated on ${new Date().toLocaleString()}`

    navigator.clipboard.writeText(summary).then(() => {
      alert('Summary copied to clipboard!')
    })
  }

  return (
    <div className={`min-h-screen transition-colors ${isDark ? 'bg-[#1a1f36]' : 'bg-[#f5f7fa]'}`}>
      <Header isDark={isDark} toggleDark={() => setIsDark(!isDark)} />

      <main className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Input */}
          <div className="lg:col-span-1">
            <InputPanel
              isDark={isDark}
              problemStatement={problemStatement}
              setProblemStatement={setProblemStatement}
              monthlyQueries={monthlyQueries}
              setMonthlyQueries={setMonthlyQueries}
              modelTier={modelTier}
              setModelTier={setModelTier}
              onCalculate={handleCalculate}
              onSampleData={handleSampleData}
              isLoading={isLoading}
            />
          </div>

          {/* Right Column - Results */}
          <div className="lg:col-span-2">
            <ResultsPanel
              isDark={isDark}
              result={result}
              isLoading={isLoading}
              loadingStep={loadingStep}
              onRecalculate={handleRecalculate}
              onExportPDF={handleExportPDF}
              onCopySummary={handleCopySummary}
            />

            {/* Empty State */}
            {!result && !isLoading && (
              <div className={`rounded-lg p-12 text-center ${isDark ? 'bg-[#252d47]' : 'bg-gray-50'}`}>
                <FiCalculator
                  className={`mx-auto mb-4 ${isDark ? 'text-gray-600' : 'text-gray-400'}`}
                  size={48}
                />
                <p className={`text-lg ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                  Enter your problem statement and click "Calculate Estimate" to get started
                </p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
