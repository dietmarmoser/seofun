
'use client'

import { motion } from 'framer-motion'

interface ProgressBarProps {
  current: number
  total: number
  errors: number
}

export function ProgressBar({ current, total, errors }: ProgressBarProps) {
  const percentage = total > 0 ? (current / total) * 100 : 0
  const errorPercentage = total > 0 ? (errors / total) * 100 : 0
  
  return (
    <div className="w-full">
      <div className="flex justify-between text-sm font-medium mb-2">
        <span className="text-gray-700">Progress</span>
        <span className="text-gray-700">{percentage.toFixed(1)}%</span>
      </div>
      
      <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
        <div className="h-full relative">
          {/* Success progress */}
          <motion.div
            className="h-full bg-gradient-to-r from-green-500 to-green-600 absolute left-0"
            initial={{ width: 0 }}
            animate={{ width: `${Math.max(0, percentage - errorPercentage)}%` }}
            transition={{ duration: 0.5, ease: "easeOut" }}
          />
          
          {/* Error progress */}
          {errors > 0 && (
            <motion.div
              className="h-full bg-red-500 absolute"
              style={{ left: `${Math.max(0, percentage - errorPercentage)}%` }}
              initial={{ width: 0 }}
              animate={{ width: `${errorPercentage}%` }}
              transition={{ duration: 0.5, ease: "easeOut", delay: 0.2 }}
            />
          )}
        </div>
      </div>
      
      <div className="flex justify-between text-xs text-gray-500 mt-1">
        <span>{current - errors} successful</span>
        {errors > 0 && <span className="text-red-600">{errors} errors</span>}
      </div>
    </div>
  )
}
