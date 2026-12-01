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

    var data = {"OkPercent": 99.99974304024504, "KoPercent": 2.5695975496317766E-4};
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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.9999974304024504, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [1.0, 500, 1500, "04 Product detail A"], "isController": false}, {"data": [1.0, 500, 1500, "03 Search"], "isController": false}, {"data": [1.0, 500, 1500, "07 Add to cart B"], "isController": false}, {"data": [1.0, 500, 1500, "09 Apply coupon"], "isController": false}, {"data": [1.0, 500, 1500, "02 Login wrong password (5%)"], "isController": false}, {"data": [1.0, 500, 1500, "10 Checkout"], "isController": false}, {"data": [1.0, 500, 1500, "11 Coupon usage"], "isController": false}, {"data": [1.0, 500, 1500, "08 Read cart"], "isController": false}, {"data": [1.0, 500, 1500, "01 Login"], "isController": false}, {"data": [0.9999721804929617, 500, 1500, "06 Add to cart A"], "isController": false}, {"data": [1.0, 500, 1500, "05 Product detail B"], "isController": false}, {"data": [1.0, 500, 1500, "12 My orders"], "isController": false}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 389166, 1, 2.5695975496317766E-4, 3.272403036236467, 0, 324, 3.0, 13.0, 18.0, 30.0, 465.00229414801083, 186.1622954197992, 134.91020645315754], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["04 Product detail A", 36121, 0, 0.0, 2.9349962625619295, 0, 250, 2.0, 9.0, 13.0, 24.0, 43.34038054968288, 19.597883605968015, 6.983557412790697], "isController": false}, {"data": ["03 Search", 36221, 0, 0.0, 2.8450070401148726, 0, 275, 2.0, 9.0, 13.0, 24.0, 43.36701707334595, 20.165698764247743, 7.557952077745983], "isController": false}, {"data": ["07 Add to cart B", 35855, 0, 0.0, 1.1724166782875503, 0, 161, 1.0, 3.0, 5.0, 9.0, 43.370343176685616, 12.452032122993721, 17.63977935466429], "isController": false}, {"data": ["09 Apply coupon", 35680, 0, 0.0, 4.818357623318347, 0, 324, 4.0, 14.0, 19.0, 34.0, 43.294298087552036, 16.424461031946535, 10.579941951073682], "isController": false}, {"data": ["02 Login wrong password (5%)", 1812, 0, 0.0, 3.631898454746139, 0, 153, 2.0, 7.0, 11.0, 20.86999999999989, 2.185302034791166, 0.6778849574758555, 0.5121801644041796], "isController": false}, {"data": ["10 Checkout", 35591, 0, 0.0, 4.706611221938127, 1, 260, 4.0, 10.0, 14.0, 26.0, 43.229790428253196, 13.327269655853652, 18.414030369319494], "isController": false}, {"data": ["11 Coupon usage", 28405, 0, 0.0, 4.693715895088884, 1, 267, 4.0, 10.0, 13.0, 23.0, 34.54175776870338, 9.950994669694822, 12.361504589277768], "isController": false}, {"data": ["08 Read cart", 35760, 0, 0.0, 1.0691554809843407, 0, 151, 1.0, 3.0, 4.0, 9.0, 43.35922438398619, 17.22098506586334, 13.611757660084171], "isController": false}, {"data": ["01 Login", 36322, 0, 0.0, 5.21265348824404, 1, 247, 5.0, 13.0, 17.0, 28.0, 43.42363086207659, 27.826538752141474, 10.135007593785454], "isController": false}, {"data": ["06 Add to cart A", 35946, 1, 0.002781950703833528, 1.1647471206810176, 0, 141, 1.0, 3.0, 4.0, 9.0, 43.342219778550266, 12.446488077528508, 17.698179286669852], "isController": false}, {"data": ["05 Product detail B", 36030, 0, 0.0, 2.986927560366361, 0, 277, 2.0, 9.0, 13.0, 25.0, 43.3586007795643, 19.441329725807694, 6.986493289675888], "isController": false}, {"data": ["12 My orders", 35423, 0, 0.0, 4.686644270671596, 0, 265, 5.0, 12.0, 16.0, 25.0, 43.270704842317166, 18.471330337041937, 14.090831915962143], "isController": false}]}, function(index, item){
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
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": [{"data": ["Non HTTP response code: java.net.BindException/Non HTTP response message: Address already in use: connect", 1, 100.0, 2.5695975496317766E-4], "isController": false}]}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 389166, 1, "Non HTTP response code: java.net.BindException/Non HTTP response message: Address already in use: connect", 1, "", "", "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["06 Add to cart A", 35946, 1, "Non HTTP response code: java.net.BindException/Non HTTP response message: Address already in use: connect", 1, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
