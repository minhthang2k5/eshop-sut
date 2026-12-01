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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 651, 0, 0.0, 4.281105990783414, 0, 25, 3.0, 8.0, 10.399999999999977, 14.0, 390.05392450569207, 155.54200681545836, 112.46559504194128], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["04 Product detail A", 60, 0, 0.0, 3.1999999999999993, 1, 12, 3.0, 5.0, 7.0, 12.0, 40.05340453938585, 18.124426318424565, 6.453917723631509], "isController": false}, {"data": ["03 Search", 60, 0, 0.0, 3.9499999999999997, 1, 12, 4.0, 6.0, 7.949999999999996, 12.0, 38.26530612244898, 17.943090322066325, 6.664042570153061], "isController": false}, {"data": ["07 Add to cart B", 60, 0, 0.0, 2.216666666666666, 0, 5, 2.0, 4.0, 4.0, 5.0, 42.40282685512368, 12.174249116607774, 17.09847062720848], "isController": false}, {"data": ["09 Apply coupon", 60, 0, 0.0, 6.183333333333332, 1, 25, 5.0, 11.0, 22.449999999999953, 25.0, 45.04504504504504, 17.08837743993994, 10.882953265765765], "isController": false}, {"data": ["02 Login wrong password (5%)", 3, 0, 0.0, 5.0, 4, 6, 5.0, 6.0, 6.0, 6.0, 3.7359900373599007, 1.1456063200498132, 0.8646773816936487], "isController": false}, {"data": ["10 Checkout", 60, 0, 0.0, 7.850000000000002, 3, 17, 7.0, 12.899999999999999, 14.0, 17.0, 48.03843074459568, 14.67658501801441, 20.28966923538831], "isController": false}, {"data": ["11 Coupon usage", 48, 0, 0.0, 7.375000000000002, 3, 12, 7.0, 11.0, 12.0, 12.0, 40.54054054054054, 11.679159628378379, 14.361407305743244], "isController": false}, {"data": ["08 Read cart", 60, 0, 0.0, 1.9500000000000004, 1, 4, 2.0, 3.0, 3.0, 4.0, 42.492917847025495, 16.889966581090654, 13.187743449008499], "isController": false}, {"data": ["01 Login", 60, 0, 0.0, 5.333333333333333, 3, 14, 5.0, 8.0, 9.0, 14.0, 36.45200486026731, 23.056605027339003, 8.472243317132444], "isController": false}, {"data": ["06 Add to cart A", 60, 0, 0.0, 2.45, 1, 7, 2.0, 4.0, 5.949999999999996, 7.0, 41.26547455295736, 11.847704607977992, 16.711711227647868], "isController": false}, {"data": ["05 Product detail B", 60, 0, 0.0, 3.133333333333333, 1, 8, 3.0, 6.0, 6.949999999999996, 8.0, 41.20879120879121, 18.503042367788463, 6.640088427197802], "isController": false}, {"data": ["12 My orders", 60, 0, 0.0, 4.033333333333333, 1, 8, 4.0, 6.0, 7.0, 8.0, 51.724137931034484, 21.793339170258623, 16.65880926724138], "isController": false}]}, function(index, item){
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
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 651, 0, "", "", "", "", "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
