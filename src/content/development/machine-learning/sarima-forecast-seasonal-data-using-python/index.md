---
title: 'SARIMA Using Python – Forecast Seasonal Data'
description: 'To build a SARIMA model in Python, find d and D by differencing until the data is stationary, then grid search the rest with SARIMAX for the lowest AIC.'
pubDate: 'Jul 20, 2020'
updatedDate: 'Jan 01, 2027'
pubTime: '2020-07-20T16:00:00Z'
updatedTime: '2027-01-02T02:47:01Z'
heroImage: './hero.jpg'
author: 'Saransh Kataria'
categories: ["Machine Learning"]
categoryHierarchy: ["Development","Machine Learning"]
categoryPaths: ["development/machine-learning"]
tags: []
---

In this article, we explore the world of time series and how to implement the SARIMA model to forecast seasonal data using python. SARIMA is a widely used technique in time series analysis to predict future values based on historical data having a seasonal component. For example, the sales of electronic appliances during the holiday season. The weather forecast over several years. For this article, we will use the AQI dataset of different cities in India available on [Kaggle](https://www.kaggle.com/rohanrao/air-quality-data-in-india), to predict the future AQI levels.

Without further ado, let us begin\!

## What is SARIMA?

SARIMA is Seasonal ARIMA, or simply put, ARIMA with a seasonal component. As mentioned above, ARIMA is a statistical analysis model that uses time-series data to either better understand the data set or to predict future trends. It consists of 3 components –

| Component | Explanation |
| --- | --- |
| **Autoregressive** | A model that uses the dependent relationship between an observation and some number of lagged observations. |
| **Integrated** | The use of differencing of raw observations (e.g. subtracting an observation from observation at the previous time step) in order to make the time series stationary. |
| **Moving Average** | A model that uses the dependency between an observation and a residual error from a moving average model applied to lagged observations. |

It will go beyond the scope of this article to explain each of the above components in detail. However, for all the learning enthusiasts – please read [**Forecasting: Principles and Practice** by Rob J Hyndman and George Athanasopoulos](https://otexts.com/fpp2/). This book is a one-stop-shop for understanding the concepts of time series in-depth.

## SARIMA Equation

A typical SARIMA model equation looks like the following –

SARIMA(p,d,q)x(P,D,Q)<sub>lag</sub>

The parameters for these types of models are as follows:

- ***p*** and seasonal ***P***: indicate the number of AR terms (lags of the **stationary series**)
- ***d*** and seasonal ***D***: indicate how often the series needs to be differenced to make it **stationary**
- ***q*** and seasonal ***Q***: indicate the number of MA terms (lags of the forecast errors)
- **lag**: indicates the seasonal length in the data

### Making a Time Series Stationary

A stationary time series is the one that does not have any trend or seasonality. It is essential to remove any trend or seasonality before modeling the time series data because if the statistical properties do not change over time, it is easier to model the data accurately. One of the popular ways of making the series stationary is **differencing**.

## SARIMA Modeling

Modeling a time series data is a highly subjective and individual process. One may have different parameters for the same time series. Hence, there is no fixed solution. The best solution is the one that successfully fulfills the business requirements. Owing to this level of subjectivity involved, it sometimes gets tough to understand the model building process.

Several studies, tutorials, and implementations later, I was able to crunch the findings into a framework. This framework helps to understand the model building process in a structured manner. It involves the following steps –

1. Plot the series – to check for outliers
2. Transform the data (to make the variance constant)
3. Apply statistical tests to check if the series is stationary (Both trend and seasonality)
4. If non-stationary (has either trend or seasonality), make it stationary by differencing
5. Plot ACF of stationary series for MA order, Seasonal MA order at seasonal spikes
6. Plot PACF of stationary series for AR order, Seasonal AR order at seasonal spikes
7. Run SARIMA with those parameters
8. Check for model validity using residual plots

**Please note that the above-mentioned list is not exhaustive**. It does not cover all possible scenarios. However, by following these steps, one would be able to build a basic working SARIMA model. The later subjectivity, in terms of finding the ideal parameters, will still remain.

Now that we have set up the basic context and the framework on which we need to build the model, let us get our hands dirty by doing some coding.

## Implementation

Let us start by importing the required python packages –

```python
import warnings
import itertools
import numpy as np
import matplotlib.pyplot as plt
import pandas as pd
import statsmodels.api as sm
import matplotlib
import pmdarima as pm

warnings.filterwarnings('ignore')
plt.style.use('fivethirtyeight')
```

### Data Preprocessing

Once we are done importing the packages, we import the AQI dataset from the local machine. Alternatively, the data can be imported using the [Kaggle API](https://www.kaggle.com/docs/api) directly into the project. For the scope of understanding, we will use the AQI data of Delhi to do the analysis.

```python
series = pd.read_csv('city_day.csv')
series_delhi = series.loc[series['City'] == 'Delhi']
ts_delhi = series_delhi[['Date','AQI']]
#converting 'Date' column to type 'datetime' so that indexing can happen later
ts_delhi['Date'] = pd.to_datetime(ts_delhi['Date'])
```

After importing the data, we will extract the ‘Date’ and ‘AQI’ columns. We then check for empty/NaN fields and remove them. Finally, we index the data frame by ‘Date’. (*Index refers to a position within an ordered list. The [pandas documentation](https://pandas.pydata.org/docs/user_guide/indexing.html) explains it in detail*)

```python
ts_delhi.isnull().sum()
ts_delhi = ts_delhi.dropna()
ts_delhi.isnull().sum()

ts_delhi = ts_delhi.set_index('Date')
```

```python
Date    0
AQI     0
dtype: int64
```

We then aggregate the data from daily to monthly in order to carry out the analysis (Working with daily data can be cumbersome). The data ends on July 1, 2020, so we leave out July, as it only has a single day. Plotting the series should yield the following –

```python
ts_month_avg = ts_delhi['AQI'][:'2020-06'].resample('MS').mean()
ts_month_avg.plot(figsize = (15, 6))
plt.show()
```

<figure>

![Plot of AQI data from 2015 to 2020](./image.png)

<figcaption>Plot of AQI data from 2015 to 2020</figcaption>
</figure>

Voila! Our data is ready to be used.

### Identifying Variance, Trend and Seasonality in the data

As we can see from the plot above, the variance of the data remains about the same throughout the data. Hence, there is no need to transform the data. We now proceed to check the trend and seasonal components of the data. Each time series can be decomposed into 3 components –

- Trend
- Seasonality
- Noise

Let us see our decomposed time series –

```python
from pylab import rcParams
rcParams['figure.figsize'] = 18, 8
decomposition = sm.tsa.seasonal_decompose(ts_month_avg, model='additive')
fig = decomposition.plot()
plt.show()
```

<figure>

![Time series data decomposed into trend, seasonality and residuals](./image-1.png)

<figcaption>Time series data decomposed into trend, seasonality and residuals</figcaption>
</figure>

As we can see, there is a downward trend and an annual seasonality (lag = 12) in the data. We can also verify the presence of seasonality by looking at the ACF plot. It shows spikes at lag values 12, 24, 36, and so on. Therefore the series is not stationary. We have to remove it in order to do the analysis. It will be done by **differencing** and verified using statistical tests like ADF (for trend) and OCSB (for seasonality).

### Thumb Rule for Statistical Tests –

**ADF**: if the p-value is less than the significance level of 0.05, the series is stationary  
**OCSB**: if the test statistic is less than the critical value, the series does not need seasonal differencing

```python
from statsmodels.tsa.stattools import adfuller

def adf_test(timeseries):
    #Perform Dickey-Fuller test:
    print ('Results of Dickey-Fuller Test:')
    dftest = adfuller(timeseries, autolag='AIC')
    dfoutput = pd.Series(dftest[0:4], index=['Test Statistic','p-value','#Lags Used','Number of Observations Used'])
    for key,value in dftest[4].items():
       dfoutput['Critical Value (%s)'%key] = value
    print (dfoutput)

print(adf_test(ts_month_avg))
```

After running the ADF test on the time series, we obtain the following output. Since the p-value of **0.97** is greater than the significance level of **0.05**, we have to assume that the series is not stationary. Hence, we would do **first-order differencing** for the trend and re-run the ADF test to check for stationarity.

```python
Results of Dickey-Fuller Test:
Test Statistic                  0.097492
p-value                         0.965889
#Lags Used                     11.000000
Number of Observations Used    54.000000
Critical Value (1%)            -3.557709
Critical Value (5%)            -2.916770
Critical Value (10%)           -2.596222
dtype: float64
None
```

```python
ts_t_adj = ts_month_avg - ts_month_avg.shift(1)
ts_t_adj = ts_t_adj.dropna()
ts_t_adj.plot()
plt.show()

print(adf_test(ts_t_adj))
```

<figure>

![The monthly change of the AQI, which moves around zero without a trend](./image-2.png)

<figcaption>Differenced data to remove the trend</figcaption>
</figure>

The trend now seems to have disappeared from the data. Running the ADF test validates the observation. The p-value is less than the significance level of 0.05. Hence we can confirm that the series is now trend stationary.

```python
Results of Dickey-Fuller Test:
Test Statistic                -6.748995e+00
p-value                        2.984219e-09
#Lags Used                     1.000000e+01
Number of Observations Used    5.400000e+01
Critical Value (1%)           -3.557709e+00
Critical Value (5%)           -2.916770e+00
Critical Value (10%)          -2.596222e+00
dtype: float64
None
```

Let us now move onto seasonal differencing. Since the data is showing an annual seasonality, we would perform the differencing at a lag 12, i.e yearly.

```python
ts_s_adj = ts_t_adj - ts_t_adj.shift(12)
ts_s_adj = ts_s_adj.dropna()
ts_s_adj.plot()
plt.show()
```

**Quick Hack –** use the following python functions in the [pmdarima](https://alkaline-ml.com/pmdarima/modules/classes.html#module-pmdarima.arima) package to identify the differencing order for trend and seasonality. These functions perform statistical tests like the ones mentioned above out of the box. By default, nsdiffs uses OCSB, and ndiffs uses a similar test (KPSS) instead of ADF.

- [ndiffs](https://alkaline-ml.com/pmdarima/modules/generated/pmdarima.arima.ndiffs.html)(time\_series) – count differencing order for the trend
- [nsdiffs](https://alkaline-ml.com/pmdarima/modules/generated/pmdarima.arima.nsdiffs.html)(time\_series, lag) – count differencing order for seasonality

Alternatively, if nsdiffs() shows ‘0’ as output and there is a clear seasonal component in the data, use the following code snippet –

```python
#pitfall 
#takes default_lag_value = 3. Change it to the lag for seasonal component as per the data.
pm.arima.nsdiffs(ts_month_avg, m=12, max_lag=12)
```

That is the case for our data: nsdiffs() shows ‘0’ by default, and ‘1’ with the code above. ndiffs() shows ‘0’ as well, even though we can see a trend. So it is better to look at the plots too, and not rely on these functions alone.

Now that the data are stationary, let us proceed to the next step in the process – the ACF and PACF plots.

### ACF and PACF Plots

By now, we have been able to identify 3 out of 7 components for our SARIMA equation. Those are **trend differencing order(d)**, **seasonal differencing order(D)** and **lag = 12**. Let us now try and figure out the other 4 components, i.e – ***p*** and seasonal ***P***, ***q*** and seasonal ***Q***. In order to figure these out, we would need to plot the ACF and PACF plots.

ACF stands for Auto Correlation Function and PACF stands for Partial Auto Correlation Function.

```python
from statsmodels.graphics.tsaplots import plot_acf, plot_pacf
plot_acf(ts_s_adj)
matplotlib.pyplot.show()
plot_pacf(ts_s_adj)
matplotlib.pyplot.show()
```

The code yields the following –

<figure>

![ACF Plot](./image-3.png)

<figcaption>ACF Plot</figcaption>
</figure>

<figure>

![PACF Plot](./image-4.png)

<figcaption>PACF Plot</figcaption>
</figure>

We can see that –

- For ACF plot, initial spikes at lag = 1 and seasonal spikes at lag = 12, which means a probable MA order of 1 and seasonal MA order of 1
- For PACF plot, initial spikes at lag = 1 and seasonal spikes at lag = 12, which means a probable AR order of 1 and seasonal AR order of 1

So, our probable SARIMA model equation can be –

**SARIMA(1,1,1)x(1,1,1)<sub>12</sub>**

### Model Creation

Since we are unsure of the exact model equation, we will perform a grid search with the list of possible values around our estimated parameters. We will then pick the model with the least AIC. We use the original series here and not the differenced one, as SARIMAX does the differencing itself, based on ***d*** and ***D***.

```python
p = range(0, 3)
d = range(1,2)
q = range(0, 3)
pdq = list(itertools.product(p, d, q))
seasonal_pdq = [(x[0], x[1], x[2], 12) for x in list(itertools.product(p, d, q))]
print('Examples of parameter combinations for Seasonal ARIMA...')
print('SARIMAX: {} x {}'.format(pdq[1], seasonal_pdq[1]))
print('SARIMAX: {} x {}'.format(pdq[1], seasonal_pdq[2]))
print('SARIMAX: {} x {}'.format(pdq[2], seasonal_pdq[3]))
print('SARIMAX: {} x {}'.format(pdq[2], seasonal_pdq[4]))

for param in pdq:
    for param_seasonal in seasonal_pdq:
        try:
            mod = sm.tsa.statespace.SARIMAX(ts_month_avg,
                                            order=param,
                                            seasonal_order=param_seasonal)
            results = mod.fit(disp=False)
            print('ARIMA{}x{}12 - AIC:{}'.format(param, param_seasonal, results.aic))
        except Exception as error:
            print(error)
```

From the output we can see, the model with the least AIC (556.84) is SARIMA(1, 1, 1)x(0, 1, 1, 12). It is very close to our estimate.

### Running the SARIMA model

Upon obtaining the model orders from the grid search above, we fit a SARIMA model to our data.

```python
mod = sm.tsa.statespace.SARIMAX(ts_month_avg,
                                order=(1, 1, 1),
                                seasonal_order=(0, 1, 1, 12))
results = mod.fit(disp=False)
print(results.summary().tables[1])
```

Which yields –

```python
==============================================================================
                 coef    std err          z      P>|z|      [0.025      0.975]
------------------------------------------------------------------------------
ar.L1          0.5283      0.225      2.346      0.019       0.087       0.970
ma.L1         -0.9959      4.618     -0.216      0.829     -10.048       8.056
ma.S.L12      -0.9750      4.218     -0.231      0.817      -9.241       7.291
sigma2      1193.0509   5523.893      0.216      0.829   -9633.581     1.2e+04
==============================================================================
```

The standard errors of the two MA terms are this large because both terms are very close to -1. This does not affect the forecast, but it means that we should not read too much into these values.

### Residual Check

Once we have a fitted model to the data, it is necessary to check the residual plots to verify the validity of the model fit. A good forecasting method will yield residuals with the following properties:

1. The residuals are uncorrelated. If there are correlations between residuals, then there is information left in the residuals that should be used in computing forecasts.
2. The residuals have zero mean. If the residuals have a mean other than zero, then the forecasts are biased.

```python
results.plot_diagnostics(figsize=(18, 8))
plt.tight_layout()
plt.show()
```

<figure>

![Four plots of the residuals: over time, as a histogram, as a Q-Q plot and as a correlogram. In the correlogram, all lags after 0 are within the blue area](./image-5.png)

<figcaption>Residual Plot</figcaption>
</figure>

As we can see from the image above, the residuals are uncorrelated. Their mean is around -10, so the predictions are a little too high on average. But that is small for values that go up to 475. Hence we can say the model is fitted well.

### And the final output

We can now let the model predict every month since 2019 based on the months before it, and compare that to the actual values. We also let it forecast the 12 months after the end of our data.

```python
pred = results.get_prediction(start=pd.to_datetime('2019-01-01'))
forecast = results.get_forecast(steps=12)
forecast_ci = forecast.conf_int()

ax = ts_month_avg.plot(label='Observed', figsize=(14, 6))
pred.predicted_mean.plot(ax=ax, label='One-step ahead Forecast', alpha=.7)
forecast.predicted_mean.plot(ax=ax, label='Forecast for the next 12 months')
ax.fill_between(forecast_ci.index,
                forecast_ci.iloc[:, 0],
                forecast_ci.iloc[:, 1], color='k', alpha=.15)
ax.set_xlabel('Date')
ax.set_ylabel('AQI')
plt.legend()
plt.show()
```

<figure>

![The AQI from 2015 to June 2020. Since 2019, the predictions of the model stay close to it. The forecast until June 2021 repeats the yearly pattern](./image-6.png)

<figcaption>Predictions since 2019 and the forecast for the next 12 months, with its 95% confidence interval in gray</figcaption>
</figure>

To evaluate the model performance, we use Root Mean Squared Error (RMSE).

```python
y_forecasted = pred.predicted_mean
y_truth = ts_month_avg['2019-01-01':]
mse = ((y_forecasted - y_truth) ** 2).mean()
print('The Mean Squared Error is {}'.format(round(mse, 2)))
print('The Root Mean Squared Error is {}'.format(round(np.sqrt(mse), 2)))
```

Which yields –

```python
The Mean Squared Error is 1047.28
The Root Mean Squared Error is 32.36
```

So the predictions are typically off by around 32, while the AQI itself was between 99 and 366 in that time.

### Hurray! We have reached the end.

The original notebook can be found at this [github repository](https://github.com/aggpranshu53/SARIMA-in-Python/blob/master/Time%20Series%20Analysis.ipynb). It passes the differenced series to SARIMAX, so its results are different from the ones here.

If this article was helpful, do let us know in the comment section below. Till then, keep learning\!
