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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.9468685782632761, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.9309656688652123, 500, 1500, "04 Product detail A"], "isController": false}, {"data": [0.9312325729835053, 500, 1500, "03 Search"], "isController": false}, {"data": [0.9982205790892129, 500, 1500, "07 Add to cart B"], "isController": false}, {"data": [0.9056838490380908, 500, 1500, "09 Apply coupon"], "isController": false}, {"data": [0.9311155913978495, 500, 1500, "02 Login wrong password (5%)"], "isController": false}, {"data": [0.9295215581116364, 500, 1500, "10 Checkout"], "isController": false}, {"data": [0.92975518727507, 500, 1500, "11 Coupon usage"], "isController": false}, {"data": [0.9980171844018506, 500, 1500, "08 Read cart"], "isController": false}, {"data": [0.9296004802241046, 500, 1500, "01 Login"], "isController": false}, {"data": [0.997873653885726, 500, 1500, "06 Add to cart A"], "isController": false}, {"data": [0.9320428055347284, 500, 1500, "05 Product detail B"], "isController": false}, {"data": [0.9297201672563525, 500, 1500, "12 My orders"], "isController": false}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 314362, 0, 0.0, 127.16425331305989, 0, 2461, 5.0, 234.0, 369.0, 507.9900000000016, 351.88962046400417, 141.30569714315376, 101.83761096874811], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["04 Product detail A", 29565, 0, 0.0, 145.83531202435324, 0, 1843, 28.0, 754.0, 900.9500000000007, 1146.9900000000016, 33.281588240392914, 15.049363617322525, 5.362755917641437], "isController": false}, {"data": ["03 Search", 29767, 0, 0.0, 143.69687909429965, 0, 1811, 27.0, 751.0, 892.0, 1150.0, 33.385336113295025, 15.519865144893727, 5.81836594442245], "isController": false}, {"data": ["07 Add to cart B", 28942, 0, 0.0, 53.16723101375165, 0, 784, 9.0, 272.0, 334.0, 445.9900000000016, 32.76754538908489, 9.407869476944292, 13.323329493592995], "isController": false}, {"data": ["09 Apply coupon", 28537, 0, 0.0, 216.85418929810538, 0, 2461, 36.0, 1129.0, 1399.9500000000007, 1710.0, 32.47062089807659, 12.317905366820616, 7.932665759165893], "isController": false}, {"data": ["02 Login wrong password (5%)", 1488, 0, 0.0, 149.0806451612904, 0, 1671, 11.0, 684.1000000000001, 865.1999999999998, 1136.5499999999995, 1.7109682493506255, 0.5310977893669303, 0.40100818344155287], "isController": false}, {"data": ["10 Checkout", 28342, 0, 0.0, 148.1228212546749, 1, 1795, 25.0, 756.0, 906.0, 1192.9900000000016, 32.312752603706464, 9.95914829797119, 13.759555919833772], "isController": false}, {"data": ["11 Coupon usage", 22507, 0, 0.0, 147.897498556004, 2, 1810, 13.0, 691.0, 853.9500000000007, 1111.0, 25.745677501272585, 7.41696763952677, 9.210063312881417], "isController": false}, {"data": ["08 Read cart", 28747, 0, 0.0, 53.89143214944163, 0, 709, 8.0, 274.0, 338.0, 447.0, 32.59249013336538, 12.944672176742293, 10.227567684659975], "isController": false}, {"data": ["01 Login", 29986, 0, 0.0, 148.75111718802123, 0, 1783, 33.0, 771.0, 911.0, 1160.0, 33.57466124145406, 21.640695810879127, 7.901848983584403], "isController": false}, {"data": ["06 Add to cart A", 29158, 0, 0.0, 52.80386171891059, 0, 849, 8.0, 272.0, 334.0, 454.0, 32.88884477340558, 9.442695667364493, 13.425984616346629], "isController": false}, {"data": ["05 Product detail B", 29342, 0, 0.0, 144.03738668120786, 0, 1872, 27.0, 753.0, 891.9500000000007, 1147.0, 33.07721097177694, 14.831418844749491, 5.3298240335382765], "isController": false}, {"data": ["12 My orders", 27981, 0, 0.0, 147.7825310031811, 0, 1767, 24.0, 752.0, 895.0, 1159.9900000000016, 32.12333634502766, 13.707574143360477, 10.456218773283707], "isController": false}]}, function(index, item){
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
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 314362, 0, "", "", "", "", "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
