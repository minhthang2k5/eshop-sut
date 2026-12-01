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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 73606, 0, 0.0, 4.831046382088434, 0, 119, 2.0, 17.0, 29.0, 59.0, 284.31050665719044, 115.04123370345086, 80.92912660828992], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["04 Product detail A", 7290, 0, 0.0, 3.272565157750338, 0, 88, 1.0, 6.0, 14.0, 36.090000000000146, 28.519787803389512, 12.89600653896335, 4.595473620663349], "isController": false}, {"data": ["03 Search", 7486, 0, 0.0, 4.003072401816707, 0, 86, 1.0, 9.0, 18.0, 44.0, 29.156880844716046, 13.56286852017924, 5.081541365545727], "isController": false}, {"data": ["07 Add to cart B", 6719, 0, 0.0, 1.6536687006995128, 0, 57, 1.0, 3.0, 6.0, 15.0, 26.892458184408856, 7.721076861539262, 10.89530073655077], "isController": false}, {"data": ["09 Apply coupon", 6405, 0, 0.0, 9.118188914910217, 0, 119, 4.0, 24.0, 41.0, 75.9399999999996, 25.937474690208145, 9.84045893612821, 6.316307699997975], "isController": false}, {"data": ["02 Login wrong password (5%)", 376, 0, 0.0, 4.816489361702129, 0, 63, 2.0, 12.300000000000011, 22.0, 39.690000000000055, 1.4740011290221415, 0.458420231449539, 0.3421268775383397], "isController": false}, {"data": ["10 Checkout", 6257, 0, 0.0, 8.750039955250077, 2, 92, 5.0, 20.0, 32.0, 54.0, 25.477006767266303, 7.832763371662175, 10.81213112392811], "isController": false}, {"data": ["11 Coupon usage", 4851, 0, 0.0, 8.949288806431653, 1, 91, 5.0, 21.0, 32.0, 54.47999999999956, 19.91878097553164, 5.738320691193198, 7.096716125292048], "isController": false}, {"data": ["08 Read cart", 6562, 0, 0.0, 1.9539774459006374, 0, 58, 1.0, 5.0, 9.0, 19.0, 26.44783987811907, 10.504434003329155, 8.260990355627118], "isController": false}, {"data": ["01 Login", 7720, 0, 0.0, 5.986917098445609, 0, 111, 3.0, 14.0, 24.0, 50.0, 29.820651187225018, 18.979800625094157, 6.930971662655816], "isController": false}, {"data": ["06 Add to cart A", 6918, 0, 0.0, 1.4150043365134457, 0, 58, 1.0, 2.0, 5.0, 13.0, 27.535533894021228, 7.905709926603752, 11.20059143136615], "isController": false}, {"data": ["05 Product detail B", 7108, 0, 0.0, 2.8597355092853136, 0, 92, 1.0, 5.0, 11.0, 30.0, 28.05372359109764, 12.57890556856349, 4.520375383331163], "isController": false}, {"data": ["12 My orders", 5914, 0, 0.0, 7.2923571187013705, 0, 94, 3.0, 18.0, 32.0, 55.0, 24.61356617861275, 10.464729199788575, 7.976090902989919], "isController": false}]}, function(index, item){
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
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 73606, 0, "", "", "", "", "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
