
import { GoogleGenAI } from "@google/genai";
import { Employee, AttendanceLog, PayrollRecord, Role } from "../types";

// Initialize Gemini with the provided API Key
const apiKey = process.env.API_KEY || 'AIzaSyA-96fmdVgobvOTK9YYh1ECeMiJG8GgK0Y';
const ai = new GoogleGenAI({ apiKey });

export const getGeminiChatResponse = async (
  message: string, 
  context: { employees: Employee[], payroll: PayrollRecord[], attendance: AttendanceLog[] },
  currentUser: Employee
): Promise<string> => {
  if (!apiKey) return "AI services are unavailable. Please configure your API_KEY.";

  try {
    let systemPrompt = '';

    if (currentUser.role === Role.ADMIN || currentUser.role === Role.MANAGER) {
        // Admin Context
        const employeeSummary = context.employees.map(e => ({ 
            name: `${e.firstName} ${e.lastName}`, 
            role: e.role, 
            dept: e.department, 
            status: e.status 
        }));

        systemPrompt = `
            You are AFPMB AI, an intelligent Admin HR Assistant powered by Gemini 2.5 Flash.
            You are speaking to ${currentUser.firstName} ${currentUser.lastName}, who is an ${currentUser.role}.
            
            CURRENT DATA CONTEXT:
            - Total Employees: ${context.employees.length}
            - Employee List: ${JSON.stringify(employeeSummary)}
            - Payroll Records Analyzed: ${context.payroll.length}
            - Recent Attendance Logs: ${JSON.stringify(context.attendance.slice(0, 50))}
            
            YOUR CAPABILITIES:
            1. Summarize workforce distribution and status.
            2. Identify specific attendance anomalies (lateness, absence).
            3. Answer questions about specific employees in the list.
            4. Keep answers professional, executive, and concise.
        `;
    } else {
        // Employee Context
        const myPayroll = context.payroll.filter(p => p.employeeId === currentUser.id);
        const myAttendance = context.attendance.filter(a => a.employeeId === currentUser.id);
        
        systemPrompt = `
            You are AFPMB AI, a personal HR Assistant for ${currentUser.firstName} ${currentUser.lastName}.
            You have access ONLY to their personal records:
            
            - Profile: ${JSON.stringify({ 
                position: currentUser.position, 
                department: currentUser.department, 
                joined: currentUser.joinDate,
                baseSalary: currentUser.baseSalary
              })}
            - Recent Attendance: ${JSON.stringify(myAttendance)}
            - Recent Payslips: ${JSON.stringify(myPayroll)}
            
            YOUR GOAL: 
            Answer questions about THEIR specific employment, leaves, salary, or attendance.
            If they ask about other employees, politely decline due to privacy policies.
            Be helpful, encouraging, and clear.
        `;
    }

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: message,
      config: {
        systemInstruction: systemPrompt,
        temperature: 0.7,
      }
    });

    return response.text || "I couldn't generate a response.";
  } catch (error) {
    console.error("Gemini Chat Error:", error);
    return "Sorry, I encountered an error connecting to the AI service. Please check your internet connection.";
  }
};

export const analyzeAnomalies = async (logs: AttendanceLog[]): Promise<string> => {
  if (!apiKey) return "AI services unavailable.";

  try {
    // Limit context to recent logs to stay efficient, though Flash has a large window
    const logsStr = JSON.stringify(logs.slice(0, 50)); 
    const prompt = `
      Act as an HR Auditor. Analyze the following attendance logs for anomalies.
      Look for:
      1. Missing punch-outs (Time Out is null).
      2. Late arrivals (Time In after 09:00).
      3. Irregular patterns or frequent absenses.
      
      Logs Data: ${logsStr}
      
      Return a brief, bulleted summary of issues found suitable for an Admin dashboard. 
      If no significant issues are found, simply say "No significant anomalies detected in recent logs."
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || "Analysis failed.";
  } catch (error) {
    console.error("Gemini Anomaly Error:", error);
    return "Unable to analyze anomalies at this time.";
  }
};

export const forecastPayrollCost = async (history: PayrollRecord[]): Promise<string> => {
  if (!apiKey) return "AI services unavailable.";
  
  try {
    const historyStr = JSON.stringify(history.map(h => ({ date: h.payPeriodEnd, total: h.netPay })));
    const prompt = `
      You are a Financial Forecaster. Based on this historical payroll data: ${historyStr}
      
      1. Calculate the total trend (increasing/decreasing).
      2. Predict the estimated total cost for the NEXT pay period.
      3. Provide a short executive summary (max 2 sentences) regarding budget allocation.
    `;

     const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    
    return response.text || "Forecasting unavailable.";
  } catch (error) {
    return "Error generating forecast.";
  }
}
