/*
   Licensed to the Apache Software Foundation (ASF) under one or more
   contributor license agreements.  See the NOTICE file distributed with
   this work for additional information regarding copyright ownership.
   The ASF licenses this file to You under the Apache License, Version 2.0
   (the "License"); you may not use this file except in compliance with
   the License.  You may obtain a copy of the License at

       http://www.apache.org/licenses/LICENSE-2.0

   Unless required by applicable law or agreed to in writing, software
   distributed under the License is distributed on an "AS IS" BASIS,
   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   See the License for the specific language governing permissions and
   limitations under the License.
*/
var showControllersOnly = false;
var seriesFilter = "";
var filtersOnlySampleSeries = true;

/*
 * Add header in statistics table to group metrics by category
 * format
 *
 */
function summaryTableHeader(header) {
    var newRow = header.insertRow(-1);
    newRow.className = "tablesorter-no-sort";
    var cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Requests";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 3;
    cell.innerHTML = "Executions";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 7;
    cell.innerHTML = "Response Times (ms)";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Throughput";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 2;
    cell.innerHTML = "Network (KB/sec)";
    newRow.appendChild(cell);
}

/*
 * Populates the table identified by id parameter with the specified data and
 * format
 *
 */
function createTable(table, info, formatter, defaultSorts, seriesIndex, headerCreator) {
    var tableRef = table[0];

    // Create header and populate it with data.titles array
    var header = tableRef.createTHead();

    // Call callback is available
    if(headerCreator) {
        headerCreator(header);
    }

    var newRow = header.insertRow(-1);
    for (var index = 0; index < info.titles.length; index++) {
        var cell = document.createElement('th');
        cell.innerHTML = info.titles[index];
        newRow.appendChild(cell);
    }

    var tBody;

    // Create overall body if defined
    if(info.overall){
        tBody = document.createElement('tbody');
        tBody.className = "tablesorter-no-sort";
        tableRef.appendChild(tBody);
        var newRow = tBody.insertRow(-1);
        var data = info.overall.data;
        for(var index=0;index < data.length; index++){
            var cell = newRow.insertCell(-1);
            cell.innerHTML = formatter ? formatter(index, data[index]): data[index];
        }
    }

    // Create regular body
    tBody = document.createElement('tbody');
    tableRef.appendChild(tBody);

    var regexp;
    if(seriesFilter) {
        regexp = new RegExp(seriesFilter, 'i');
    }
    // Populate body with data.items array
    for(var index=0; index < info.items.length; index++){
        var item = info.items[index];
        if((!regexp || filtersOnlySampleSeries && !info.supportsControllersDiscrimination || regexp.test(item.data[seriesIndex]))
                &&
                (!showControllersOnly || !info.supportsControllersDiscrimination || item.isController)){
            if(item.data.length > 0) {
                var newRow = tBody.insertRow(-1);
                for(var col=0; col < item.data.length; col++){
                    var cell = newRow.insertCell(-1);
                    cell.innerHTML = formatter ? formatter(col, item.data[col]) : item.data[col];
                }
            }
        }
    }

    // Add support of columns sort
    table.tablesorter({sortList : defaultSorts});
}

$(document).ready(function() {

    // Customize table sorter default options
    $.extend( $.tablesorter.defaults, {
        theme: 'blue',
        cssInfoBlock: "tablesorter-no-sort",
        widthFixed: true,
        widgets: ['zebra']
    });

    var data = {"OkPercent": 100.0, "KoPercent": 0.0};
    var dataset = [
        {
            "label" : "FAIL",
            "data" : data.KoPercent,
            "color" : "#FF6347"
        },
        {
            "label" : "PASS",
            "data" : data.OkPercent,
            "color" : "#9ACD32"
        }];
    $.plot($("#flot-requests-summary"), dataset, {
        series : {
            pie : {
                show : true,
                radius : 1,
                label : {
                    show : true,
                    radius : 3 / 4,
                    formatter : function(label, series) {
                        return '<div style="font-size:8pt;text-align:center;padding:2px;color:white;">'
                            + label
                            + '<br/>'
                            + Math.round10(series.percent, -2)
                            + '%</div>';
                    },
                    background : {
                        opacity : 0.5,
                        color : '#000'
                    }
                }
            }
        },
        legend : {
            show : true
        }
    });

    // Creates APDEX table
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [1.0, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [1.0, 500, 1500, "04 Product detail A"], "isController": false}, {"data": [1.0, 500, 1500, "03 Search"], "isController": false}, {"data": [1.0, 500, 1500, "07 Add to cart B"], "isController": false}, {"data": [1.0, 500, 1500, "09 Apply coupon"], "isController": false}, {"data": [1.0, 500, 1500, "02 Login wrong password (5%)"], "isController": false}, {"data": [1.0, 500, 1500, "10 Checkout"], "isController": false}, {"data": [1.0, 500, 1500, "11 Coupon usage"], "isController": false}, {"data": [1.0, 500, 1500, "08 Read cart"], "isController": false}, {"data": [1.0, 500, 1500, "01 Login"], "isController": false}, {"data": [1.0, 500, 1500, "06 Add to cart A"], "isController": false}, {"data": [1.0, 500, 1500, "05 Product detail B"], "isController": false}, {"data": [1.0, 500, 1500, "12 My orders"], "isController": false}]}, function(index, item){
        switch(index){
            case 0:
                item = item.toFixed(3);
                break;
            case 1:
            case 2:
                item = formatDuration(item);
                break;
        }
        return item;
    }, [[0, 0]], 3);

    // Create statistics table
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 20892, 0, 0.0, 1.8508041355542824, 0, 125, 2.0, 3.0, 4.0, 6.0, 39.289509069196704, 15.714181609606108, 11.332334313204637], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["04 Product detail A", 1953, 0, 0.0, 1.4198668714797769, 0, 72, 1.0, 2.0, 2.0, 3.0, 3.720609471265769, 1.6824575222084, 0.5995122683191914], "isController": false}, {"data": ["03 Search", 1965, 0, 0.0, 1.445292620865141, 0, 87, 1.0, 2.0, 2.0, 4.0, 3.7208227846902817, 1.7292887068531306, 0.6484589947340416], "isController": false}, {"data": ["07 Add to cart B", 1925, 0, 0.0, 1.1677922077922074, 0, 6, 1.0, 2.0, 2.0, 3.0, 3.7634997223807996, 1.0805360531054249, 1.5233582282323086], "isController": false}, {"data": ["09 Apply coupon", 1904, 0, 0.0, 1.9033613445378164, 0, 16, 2.0, 3.0, 3.0, 5.9500000000000455, 3.712825432854215, 1.4092198094056945, 0.9028028638871176], "isController": false}, {"data": ["02 Login wrong password (5%)", 99, 0, 0.0, 1.686868686868687, 1, 4, 2.0, 3.0, 3.0, 4.0, 0.20436600092893636, 0.06266691825359963, 0.04743865149403932], "isController": false}, {"data": ["10 Checkout", 1897, 0, 0.0, 3.8118081180811862, 2, 125, 3.0, 5.0, 6.0, 7.0, 3.6969045002065744, 1.135124587825355, 1.5674953642532528], "isController": false}, {"data": ["11 Coupon usage", 1512, 0, 0.0, 3.634259259259262, 2, 13, 3.0, 5.0, 6.0, 7.0, 2.953234592689963, 0.8507853562925187, 1.0511273398085086], "isController": false}, {"data": ["08 Read cart", 1916, 0, 0.0, 1.0266179540709823, 0, 5, 1.0, 2.0, 2.0, 3.0, 3.7425529836898135, 1.486370281521633, 1.1676345498828011], "isController": false}, {"data": ["01 Login", 1971, 0, 0.0, 2.058853373921863, 0, 113, 2.0, 3.0, 3.0, 5.0, 3.709133199470823, 2.35799915928196, 0.8620836928457577], "isController": false}, {"data": ["06 Add to cart A", 1931, 0, 0.0, 1.1947177628171923, 0, 4, 1.0, 2.0, 2.0, 3.0, 3.70540939880644, 1.0638577766104427, 1.5058847480475122], "isController": false}, {"data": ["05 Product detail B", 1942, 0, 0.0, 1.3779608650875383, 0, 12, 1.0, 2.0, 2.0, 4.0, 3.704982648394857, 1.6613555297629155, 0.596994274399562], "isController": false}, {"data": ["12 My orders", 1877, 0, 0.0, 1.7480021310602059, 0, 6, 2.0, 3.0, 3.0, 4.0, 3.6737362112564687, 1.559097004887224, 1.1891770626600042], "isController": false}]}, function(index, item){
        switch(index){
            // Errors pct
            case 3:
                item = item.toFixed(2) + '%';
                break;
            // Mean
            case 4:
            // Mean
            case 7:
            // Median
            case 8:
            // Percentile 1
            case 9:
            // Percentile 2
            case 10:
            // Percentile 3
            case 11:
            // Throughput
            case 12:
            // Kbytes/s
            case 13:
            // Sent Kbytes/s
                item = item.toFixed(2);
                break;
        }
        return item;
    }, [[0, 0]], 0, summaryTableHeader);

    // Create error table
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": []}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 20892, 0, "", "", "", "", "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
