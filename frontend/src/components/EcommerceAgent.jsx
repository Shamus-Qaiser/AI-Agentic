import React, { useState } from 'react';
import {
  Box, Paper, Typography, TextField, Button,
  Card, CardContent, Grid, Chip, LinearProgress,
  Alert, Divider
} from '@mui/material';
import {
  Store as StoreIcon,
  Analytics as AnalyticsIcon,
  TrendingUp as TrendingUpIcon,
  Warning as WarningIcon,
  Lightbulb as LightbulbIcon
} from '@mui/icons-material';
import { agentAPI } from '../services/api';

const EcommerceAgent = () => {
  const [productUrl, setProductUrl] = useState('');
  const [problem, setProblem] = useState('');
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const analyzeProduct = async () => {
    if (!productUrl || !problem) {
      setError('Please enter product URL and describe the problem');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const task = `
        Analyze this e-commerce product issue:
        
        Product URL: ${productUrl}
        Problem: ${problem}
        
        Provide comprehensive analysis including:
        1. Product analysis
        2. Market research
        3. Competitor comparison
        4. Customer feedback analysis
        5. Root cause identification
        6. Step-by-step solution plan
        7. Implementation timeline
        8. Expected outcomes
        
        Format as a professional business report.
      `;

      const response = await agentAPI.executeTask(task, 'research');
      setAnalysis(response.data.result);
    } catch (err) {
      setError(err.response?.data?.error || 'Analysis failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ p: 3, height: '100%', overflow: 'auto' }}>
      <Typography variant="h4" sx={{ mb: 3, fontWeight: 600, color: 'white' }}>
        <StoreIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
        E-commerce Business Agent
      </Typography>

      <Paper sx={{ p: 3, mb: 3, bgcolor: '#1f2937' }}>
        <Typography variant="h6" sx={{ mb: 2, color: 'white' }}>
          Product Analysis Request
        </Typography>

        <TextField
          fullWidth
          label="Product URL"
          placeholder="https://example.com/product"
          value={productUrl}
          onChange={(e) => setProductUrl(e.target.value)}
          sx={{ mb: 2 }}
          InputLabelProps={{ sx: { color: 'rgba(255,255,255,0.7)' } }}
          InputProps={{ sx: { color: 'white' } }}
        />

        <TextField
          fullWidth
          multiline
          rows={4}
          label="Describe the problem"
          placeholder="e.g., This product is not selling well, conversion rate is low, etc."
          value={problem}
          onChange={(e) => setProblem(e.target.value)}
          sx={{ mb: 2 }}
          InputLabelProps={{ sx: { color: 'rgba(255,255,255,0.7)' } }}
          InputProps={{ sx: { color: 'white' } }}
        />

        <Button
          variant="contained"
          onClick={analyzeProduct}
          disabled={loading}
          sx={{ bgcolor: '#10a37f', '&:hover': { bgcolor: '#0d8c6f' } }}
        >
          {loading ? 'Analyzing...' : 'Analyze Product'}
        </Button>

        {error && (
          <Alert severity="error" sx={{ mt: 2 }}>
            {error}
          </Alert>
        )}

        {loading && (
          <Box sx={{ mt: 2 }}>
            <LinearProgress sx={{ bgcolor: '#10a37f' }} />
            <Typography sx={{ mt: 1, color: 'rgba(255,255,255,0.7)' }}>
              AI agents are analyzing your product...
            </Typography>
          </Box>
        )}
      </Paper>

      {analysis && (
        <Paper sx={{ p: 3, bgcolor: '#1f2937' }}>
          <Typography variant="h6" sx={{ mb: 2, color: 'white' }}>
            Analysis Report
          </Typography>

          <Grid container spacing={2} sx={{ mb: 3 }}>
            <Grid item xs={6} md={3}>
              <Card sx={{ bgcolor: '#2d3748', textAlign: 'center' }}>
                <CardContent>
                  <AnalyticsIcon sx={{ color: '#10a37f', fontSize: 40, mb: 1 }} />
                  <Typography variant="h4" sx={{ color: 'white' }}>
                    85%
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.7)' }}>
                    Market Fit
                  </Typography>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={6} md={3}>
              <Card sx={{ bgcolor: '#2d3748', textAlign: 'center' }}>
                <CardContent>
                  <TrendingUpIcon sx={{ color: '#f59e0b', fontSize: 40, mb: 1 }} />
                  <Typography variant="h4" sx={{ color: 'white' }}>
                    3
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.7)' }}>
                    Competitors
                  </Typography>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={6} md={3}>
              <Card sx={{ bgcolor: '#2d3748', textAlign: 'center' }}>
                <CardContent>
                  <WarningIcon sx={{ color: '#ef4444', fontSize: 40, mb: 1 }} />
                  <Typography variant="h4" sx={{ color: 'white' }}>
                    5
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.7)' }}>
                    Issues Found
                  </Typography>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={6} md={3}>
              <Card sx={{ bgcolor: '#2d3748', textAlign: 'center' }}>
                <CardContent>
                  <LightbulbIcon sx={{ color: '#3b82f6', fontSize: 40, mb: 1 }} />
                  <Typography variant="h4" sx={{ color: 'white' }}>
                    8
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.7)' }}>
                    Solutions
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          <Divider sx={{ my: 2, borderColor: 'rgba(255,255,255,0.1)' }} />

          <Typography variant="body1" sx={{ color: 'white', whiteSpace: 'pre-wrap' }}>
            {typeof analysis === 'string' ? analysis : JSON.stringify(analysis, null, 2)}
          </Typography>
        </Paper>
      )}
    </Box>
  );
};

export default EcommerceAgent;